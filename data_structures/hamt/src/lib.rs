//! Mapa čije stare verzije ostaju čitljive, na tri načina: kopija po
//! verziji, istorija uz svaki ključ, i stablo po bitovima heša (HAMT).
//!
//! Nova verzija HAMT-a ne traži da se parovi kopiraju:
//! ```
//! use ds_hamt::hamt::Hamt;
//! struct Plain;
//! fn save(now: &Hamt<Plain, Plain>) -> Hamt<Plain, Plain> { now.clone() }
//! ```
//! `Rc` ne prelazi u drugu nit; za to treba `Arc`:
//! ```compile_fail,E0277
//! use ds_hamt::hamt::Hamt;
//! let old: Hamt<u32, u32> = Hamt::new();
//! std::thread::spawn(move || old.len());
//! ```

pub mod clones;
pub mod hamt;
pub mod records;

/// HAMT sa spiskom sačuvanih verzija, u obliku kakav imaju ostala dva.
pub mod kept {
    use crate::hamt::Hamt;
    use std::hash::RandomState;

    pub struct History<K, V, S = RandomState> {
        pub now: Hamt<K, V, S>,
        pub saved: Vec<Hamt<K, V, S>>,
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait Versions {
    /// Da li je svaka verzija cela kopija.
    const COPIES: bool = false;
    /// Da li zaboravljanje prolazi kroz sve ključeve.
    const SCANS: bool = false;
    fn start(pairs: &[(u64, u64)]) -> Self;
    fn save(&mut self);
    fn set(&mut self, key: u64, value: u64) -> Option<u64>;
    fn cut(&mut self, key: u64) -> Option<u64>;
    fn read(&self, key: u64) -> Option<u64>;
    fn read_at(&self, version: usize, key: u64) -> Option<u64>;
    fn back_to(&mut self, version: usize);
    /// Zbir svih vrednosti sadašnjeg stanja: prolaz kroz celu mapu.
    fn sum(&self) -> u64;
    fn drop_saved(&mut self);
}

impl Versions for clones::History<u64, u64> {
    const COPIES: bool = true;
    fn start(pairs: &[(u64, u64)]) -> Self {
        Self::new(pairs.iter().copied().collect())
    }
    fn save(&mut self) {
        clones::History::save(self);
    }
    fn set(&mut self, key: u64, value: u64) -> Option<u64> {
        self.insert(key, value)
    }
    fn cut(&mut self, key: u64) -> Option<u64> {
        self.remove(&key)
    }
    fn read(&self, key: u64) -> Option<u64> {
        self.now.get(&key).copied()
    }
    fn read_at(&self, version: usize, key: u64) -> Option<u64> {
        self.get_at(version, &key).copied()
    }
    fn back_to(&mut self, version: usize) {
        self.restore(version);
    }
    fn sum(&self) -> u64 {
        self.now.values().sum()
    }
    fn drop_saved(&mut self) {
        self.forget();
    }
}

impl Versions for records::History<u64, u64> {
    const SCANS: bool = true;
    fn start(pairs: &[(u64, u64)]) -> Self {
        Self::new(pairs.iter().copied().collect())
    }
    fn save(&mut self) {
        records::History::save(self);
    }
    fn set(&mut self, key: u64, value: u64) -> Option<u64> {
        self.insert(key, value)
    }
    fn cut(&mut self, key: u64) -> Option<u64> {
        self.remove(&key)
    }
    fn read(&self, key: u64) -> Option<u64> {
        self.get(&key).copied()
    }
    fn read_at(&self, version: usize, key: u64) -> Option<u64> {
        self.get_at(version, &key).copied()
    }
    fn back_to(&mut self, version: usize) {
        self.restore(version);
    }
    fn sum(&self) -> u64 {
        let mut total = 0;
        self.for_each(|_, value| total += value);
        total
    }
    fn drop_saved(&mut self) {
        self.forget();
    }
}

impl<S: std::hash::BuildHasher + Clone + Default> Versions for kept::History<u64, u64, S> {
    fn start(pairs: &[(u64, u64)]) -> Self {
        let mut now = hamt::Hamt::with_hasher(S::default());
        for &(key, value) in pairs {
            now.insert(key, value);
        }
        Self {
            now,
            saved: Vec::new(),
        }
    }
    fn save(&mut self) {
        self.saved.push(self.now.clone());
    }
    fn set(&mut self, key: u64, value: u64) -> Option<u64> {
        self.now.insert(key, value)
    }
    fn cut(&mut self, key: u64) -> Option<u64> {
        self.now.remove(&key)
    }
    fn read(&self, key: u64) -> Option<u64> {
        self.now.get(&key).copied()
    }
    fn read_at(&self, version: usize, key: u64) -> Option<u64> {
        self.saved.get(version)?.get(&key).copied()
    }
    fn back_to(&mut self, version: usize) {
        self.now = self.saved[version].clone();
    }
    fn sum(&self) -> u64 {
        let mut total = 0;
        self.now.for_each(|_, value| total += value);
        total
    }
    fn drop_saved(&mut self) {
        self.saved.clear();
    }
}

#[cfg(test)]
mod tests {
    use super::hamt::Hamt;
    use super::{Versions, clones, kept, records};
    use std::collections::HashMap;
    use std::hash::{BuildHasherDefault, Hasher, RandomState};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % n
        }
    }

    /// Heš je sam ključ: razlika samo u najvišim bitovima pravi najdublje
    /// moguće stablo.
    #[derive(Default)]
    struct Same(u64);
    impl Hasher for Same {
        fn finish(&self) -> u64 {
            self.0
        }
        fn write(&mut self, _: &[u8]) {}
        fn write_u64(&mut self, key: u64) {
            self.0 = key;
        }
    }

    /// Loš heš: samo tri različite vrednosti, pa se svi ključevi sudaraju.
    #[derive(Default)]
    struct Poor(u64);
    impl Hasher for Poor {
        fn finish(&self) -> u64 {
            self.0
        }
        fn write(&mut self, _: &[u8]) {}
        fn write_u64(&mut self, key: u64) {
            self.0 = [0, 1 << 63, 1 << 40][key as usize % 3];
        }
    }

    type Tree<S = RandomState> = kept::History<u64, u64, S>;

    /// Merilo je kopija cele mape po verziji. Na kraju svake grupe se čitaju
    /// svi ključevi u svim verzijama.
    fn against_copies<H: Versions>(seed: u64, keys: u64, scale: u64) {
        let mut random = Random(seed);
        let first: Vec<_> = (0..keys / 2).map(|k| (k * scale, k)).collect();
        let mut real: HashMap<u64, u64> = first.iter().copied().collect();
        let (mut saved, mut mine) = (Vec::new(), H::start(&first));
        for step in 0..600 {
            let key = random.below(keys).wrapping_mul(scale);
            match random.below(20) {
                0 if saved.len() < 12 => {
                    mine.save();
                    saved.push(real.clone());
                }
                1 if !saved.is_empty() => {
                    let back = random.below(saved.len() as u64) as usize;
                    mine.back_to(back);
                    real = saved[back].clone();
                }
                2 if random.below(5) == 0 => {
                    mine.drop_saved();
                    saved.clear();
                }
                3..9 => assert_eq!(mine.cut(key), real.remove(&key)),
                _ => assert_eq!(mine.set(key, step), real.insert(key, step)),
            }
            if step % 50 == 49 {
                for key in (0..keys).map(|k| k.wrapping_mul(scale)) {
                    assert_eq!(mine.read(key), real.get(&key).copied());
                    for (v, old) in saved.iter().enumerate() {
                        assert_eq!(mine.read_at(v, key), old.get(&key).copied());
                    }
                }
                assert_eq!(mine.sum(), real.values().sum());
            }
        }
        assert_eq!(mine.read_at(saved.len(), 0), None);
    }

    #[test]
    fn same_as_copies() {
        for seed in 1..=12 {
            for keys in [2, 9, 60, 300] {
                against_copies::<clones::History<u64, u64>>(seed, keys, 1);
                against_copies::<records::History<u64, u64>>(seed, keys, 1);
                against_copies::<Tree>(seed, keys, 1);
                // Jednaki heševi, pa heševi jednaki u svemu osim na vrhu.
                against_copies::<Tree<BuildHasherDefault<Poor>>>(seed, keys, 1);
                against_copies::<Tree<BuildHasherDefault<Same>>>(seed, keys, 1 << 55);
            }
        }
    }

    /// Izmena posle čuvanja napravi samo put do ključa, a druga ništa novo.
    #[test]
    fn only_the_path_is_new() {
        let mut now = Hamt::new();
        (0..100_000u64).for_each(|key| _ = now.insert(key, 0));
        let empty = Hamt::new();
        let (all, mut total) = (now.new_nodes(&empty), 0);
        for key in 0..1_000 {
            let old = now.clone();
            assert_eq!(now.new_nodes(&old), 0);
            now.insert(key, 1);
            let path = now.new_nodes(&old);
            // Pravilo je 3 ili 4 čvora; toliko duboko ne stigne nijedan.
            assert!((1..=8).contains(&path));
            total += path;
            now.insert(key, 2);
            assert_eq!(now.new_nodes(&old), path);
            assert_eq!((old.get(&key), now.get(&key)), (Some(&0), Some(&2)));
        }
        assert!((3_000..4_500).contains(&total), "{total}");
        assert!(all > 3_000, "{all}");
    }

    /// Dok nema drugih verzija, izmena ostaje na istoj adresi. Posle
    /// čuvanja se stara vrednost ne pomera, a nova je drugde.
    #[test]
    fn copies_only_when_shared() {
        let mut now = Hamt::new();
        (0..100u64).for_each(|key| _ = now.insert(key, 0u64));
        let place = |map: &Hamt<u64, u64>| map.get(&7).map(std::ptr::from_ref);
        let before = place(&now);
        now.insert(7, 1);
        assert_eq!(place(&now), before);
        let old = now.clone();
        assert_eq!(place(&now), before);
        now.insert(7, 2);
        assert_eq!(place(&old), before);
        assert_ne!(place(&now), before);
        // Izbacivanje ključa koga nema ne kopira ništa.
        let old = now.clone();
        assert_eq!(now.remove(&1_000), None);
        assert_eq!(now.new_nodes(&old), 0);
    }

    /// Oblik zavisi samo od ključeva: dodavanje pa brisanje ne ostavi trag.
    #[test]
    fn removal_leaves_no_trace() {
        fn run<S: std::hash::BuildHasher + Clone>(hasher: S, scale: u64) {
            let plain = || Hamt::with_hasher(hasher.clone());
            let (mut one, mut two) = (plain(), plain());
            let order = |map: &Hamt<u64, u64, S>| {
                let mut out = Vec::new();
                map.for_each(|key, _| out.push(*key));
                out
            };
            for key in 0..200u64 {
                one.insert(key.wrapping_mul(scale), 0);
                two.insert((399 - key).wrapping_mul(scale), 0);
            }
            for key in 200..400u64 {
                assert!(two.remove(&key.wrapping_mul(scale)).is_some());
                two.insert((key - 200).wrapping_mul(scale), 0);
            }
            assert_eq!(one.len(), two.len());
            assert_eq!(one.new_nodes(&plain()), two.new_nodes(&plain()));
            assert_eq!(order(&one), order(&two));
            for key in 0..200u64 {
                two.remove(&key.wrapping_mul(scale));
            }
            assert!(two.is_empty());
            assert_eq!(two.new_nodes(&plain()), 1);
        }
        run(RandomState::new(), 1);
        run(BuildHasherDefault::<Same>::default(), 1 << 55);
    }

    /// `HashMap` od milion parova ima 2^21 mesta, po 16 bajtova i još jedan.
    #[test]
    fn one_million_pairs_need_two_million_places() {
        let map: HashMap<u64, u64> = HashMap::with_capacity(1_000_000);
        assert_eq!(map.capacity(), (1 << 21) / 8 * 7);
    }

    /// Istorija uz ključ nikad ne zaboravlja obrisane sama od sebe.
    #[test]
    fn records_keep_deleted_keys_until_forgotten() {
        let mut history = records::History::new(HashMap::from([(1, 'a')]));
        history.save();
        history.remove(&1);
        assert_eq!((history.get(&1), history.get_at(0, &1)), (None, Some(&'a')));
        history.forget();
        assert_eq!(history.get_at(0, &1), None);
    }

    /// Izmišljeni heševi sa stranice: po dva bita za svaki nivo, ovde po pet,
    /// pa je stablo istog oblika kao na slici.
    #[derive(Default)]
    struct Page(u64);
    impl Hasher for Page {
        fn finish(&self) -> u64 {
            self.0
        }
        fn write(&mut self, _: &[u8]) {}
        fn write_u64(&mut self, key: u64) {
            let [x, y, z] = [
                [1, 2, 0],
                [3, 0, 1],
                [1, 0, 3],
                [0, 1, 1],
                [0, 3, 2],
                [1, 2, 3],
                [2, 1, 0],
                [3, 0, 1],
            ][key as usize];
            self.0 = x | y << 5 | z << 10;
        }
    }

    /// Početni primer sa stranice: a..h su ključevi 0..7.
    #[test]
    fn page_example() {
        fn run<H: Versions>() -> Vec<Option<u64>> {
            let mut map = H::start(&[(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6)]);
            map.save();
            map.set(0, 7);
            map.set(6, 8);
            map.save();
            map.cut(5);
            let mut out: Vec<_> = (0..8).map(|key| map.read(key)).collect();
            out.extend([map.read_at(0, 0), map.read_at(1, 5)]);
            out
        }
        let want = [
            Some(7),
            Some(2),
            Some(3),
            Some(4),
            Some(5),
            None,
            Some(8),
            None,
        ];
        type Pictured = Tree<BuildHasherDefault<Page>>;
        for out in [
            run::<clones::History<u64, u64>>(),
            run::<records::History<u64, u64>>(),
            run::<Pictured>(),
        ] {
            assert_eq!(out[..8], want);
            assert_eq!(out[8..], [Some(1), Some(6)]);
        }
        // Četiri čvora na početku; izmena ključa `a` prepiše tri.
        let mut map = Pictured::start(&[(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6)]);
        let empty = Hamt::with_hasher(BuildHasherDefault::default());
        assert_eq!(map.now.new_nodes(&empty), 4);
        map.save();
        map.set(0, 7);
        assert_eq!(map.now.new_nodes(&map.saved[0]), 3);
        // Ključ `h` ima isti heš kao `b`: zajednički spisak umesto para.
        map.save();
        map.set(7, 9);
        assert_eq!(map.now.new_nodes(&map.saved[1]), 1);
        assert_eq!((map.read(1), map.read(7)), (Some(2), Some(9)));
    }
}
