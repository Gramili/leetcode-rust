//! Skladište koje pri upisu izdaje ključ, na četiri načina: niz koji samo
//! raste, niz sa ponovo korišćenim mestima, `HashMap` i slab sa generacijama.

pub mod append;
pub mod map;
pub mod reused;
pub mod slab;

/// Zajednički oblik, za testove i merenje.
pub trait Storage<T>: Default {
    type Key: Copy;
    fn put(&mut self, value: T) -> Self::Key;
    fn read(&self, key: Self::Key) -> Option<&T>;
    fn drop_at(&mut self, key: Self::Key) -> Option<T>;
    fn each<'a>(&'a self) -> impl Iterator<Item = &'a T>
    where
        T: 'a;
}

macro_rules! storage {
    ($($name:ty, $key:ty);*) => {$(
        impl<T> Storage<T> for $name {
            type Key = $key;
            fn put(&mut self, value: T) -> $key {
                self.insert(value)
            }
            fn read(&self, key: $key) -> Option<&T> {
                self.get(key)
            }
            fn drop_at(&mut self, key: $key) -> Option<T> {
                self.remove(key)
            }
            fn each<'a>(&'a self) -> impl Iterator<Item = &'a T>
where T: 'a {
                self.iter()
            }
        }
    )*};
}
storage!(
    append::Store<T>, append::Key;
    reused::Store<T>, reused::Key;
    map::Store<T>, map::Key;
    slab::Slab<T>, slab::Key
);

#[cfg(test)]
mod tests {
    use super::{Storage, append, map, reused, slab};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    /// Čuvaju se svi ključevi ikad izdati. Merilo je spisak vrednosti po
    /// rednom broju upisa. Vraća koliko puta je ključ dao tuđu vrednost.
    fn against_list<S: Storage<usize>>(seed: u64) -> usize {
        let mut random = Random(seed);
        let (mut store, mut keys, mut real) = (S::default(), Vec::new(), Vec::new());
        let mut wrong = 0;
        for _ in 0..4_000 {
            if keys.is_empty() || random.below(2) == 0 {
                let id = keys.len();
                keys.push(store.put(id));
                real.push(Some(id));
                continue;
            }
            let old = random.below(keys.len());
            if random.below(2) == 0 {
                wrong += usize::from(store.read(keys[old]).copied() != real[old]);
            } else {
                wrong += usize::from(store.drop_at(keys[old]) != real[old].take());
            }
        }
        if wrong == 0 {
            let mut left: Vec<usize> = store.each().copied().collect();
            left.sort_unstable();
            assert!(left.into_iter().eq(real.into_iter().flatten()));
        }
        wrong
    }

    #[test]
    fn only_the_plain_index_lies() {
        for seed in 1..=20 {
            assert_eq!(against_list::<append::Store<usize>>(seed), 0);
            assert_eq!(against_list::<map::Store<usize>>(seed), 0);
            assert_eq!(against_list::<slab::Slab<usize>>(seed), 0);
            assert!(against_list::<reused::Store<usize>>(seed) > 0);
        }
    }

    /// Početni primer sa stranice: `boj` je obrisan, pa je njegovo mesto
    /// dobila `dara`; zatim se stari ključ čita, pa još jednom briše.
    #[test]
    fn page_example() {
        fn run<S: Storage<&'static str>>() -> [Option<&'static str>; 4] {
            let mut store = S::default();
            let [_, boj, _] = ["ana", "boj", "ceca"].map(|name| store.put(name));
            let first = store.read(boj).copied();
            store.drop_at(boj);
            let dara = store.put("dara");
            let second = store.read(boj).copied();
            let twice = store.drop_at(boj);
            [first, second, twice, store.read(dara).copied()]
        }
        let good = [Some("boj"), None, None, Some("dara")];
        assert_eq!(run::<append::Store<_>>(), good);
        assert_eq!(run::<map::Store<_>>(), good);
        assert_eq!(run::<slab::Slab<_>>(), good);
        // Goli broj čita tuđ zapis, a drugo brisanje ga i uklanja.
        let bad = [Some("boj"), Some("dara"), Some("dara"), None];
        assert_eq!(run::<reused::Store<_>>(), bad);
    }

    /// Hiljadu smena na jednom mestu: niz koji samo raste ima 1.001 mesto,
    /// a slab i dalje jedno. Vidi se po broju mesta kroz koja se ključevi
    /// smenjuju.
    #[test]
    fn places_are_reused() {
        let (mut slab, mut append) = (slab::Slab::default(), append::Store::default());
        let (mut a, mut b) = (slab.insert(0), append.insert(0));
        let mut seen = std::collections::HashSet::from([a]);
        for i in 1..=1_000 {
            assert_eq!(slab.remove(a), Some(i - 1));
            append.remove(b);
            (a, b) = (slab.insert(i), append.insert(i));
            // Isto mesto, a ključ nikad isti.
            assert!(seen.insert(a));
            assert!(format!("{a:?}").contains("index: 0,"));
        }
        assert_eq!(b, 1_000);
    }

    /// Sve generacije jednog mesta, 2^32 smena. Posle poslednje se mesto
    /// povlači, pa prvi ključ ni tada ne važi.
    #[test]
    #[ignore = "četiri milijarde smena: cargo test --release -- --ignored"]
    fn worn_out_place_is_retired() {
        let mut slab = slab::Slab::default();
        let first = slab.insert(0u32);
        slab.remove(first);
        for i in 1..=u32::MAX {
            let key = slab.insert(i);
            assert_eq!(slab.remove(key), Some(i));
        }
        let next = slab.insert(7);
        assert!(format!("{next:?}").contains("index: 1, generation: 0"));
        assert_eq!((slab.get(first), slab.get(next)), (None, Some(&7)));
    }

    /// Ključ iz drugog slaba se ne prepoznaje: generacija nije pečat.
    #[test]
    fn foreign_key_is_accepted() {
        let (mut one, mut two) = (slab::Slab::default(), slab::Slab::default());
        let key = one.insert("ana");
        two.insert("zoran");
        assert_eq!(two.get(key), Some(&"zoran"));
    }

    #[test]
    fn sizes() {
        assert_eq!(size_of::<slab::Key>(), 8);
        // Nijedna vrednost ključa nije slobodna da znači `None`.
        assert_eq!(size_of::<Option<slab::Key>>(), 12);
    }
}
