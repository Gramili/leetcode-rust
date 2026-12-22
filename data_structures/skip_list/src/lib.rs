//! Uređen skup celih brojeva, napravljen od nule na dva načina: povezana
//! lista i skip list (lista sa brzim trakama). Oba drže čvorove u jednom
//! `Vec` i vezuju ih rednim brojevima.

pub mod skip_list;
pub mod sorted_list;

/// Zajednički oblik, za testove i merenje.
pub trait OrderedSet: Default {
    fn insert(&mut self, key: i32) -> bool;
    fn contains(&self, key: i32) -> bool;
    fn remove(&mut self, key: i32) -> bool;
    fn keys(&self) -> Vec<i32>;
}

macro_rules! ordered_set {
    ($($name:ty),*) => {$(
        impl OrderedSet for $name {
            fn insert(&mut self, key: i32) -> bool {
                self.insert(key)
            }
            fn contains(&self, key: i32) -> bool {
                self.contains(key)
            }
            fn remove(&mut self, key: i32) -> bool {
                self.remove(key)
            }
            fn keys(&self) -> Vec<i32> {
                self.iter().collect()
            }
        }
    )*};
}
ordered_set!(sorted_list::SortedList, skip_list::SkipList);

/// Merilo: uređen skup iz standardne biblioteke.
impl OrderedSet for std::collections::BTreeSet<i32> {
    fn insert(&mut self, key: i32) -> bool {
        self.insert(key)
    }
    fn contains(&self, key: i32) -> bool {
        self.contains(&key)
    }
    fn remove(&mut self, key: i32) -> bool {
        self.remove(&key)
    }
    fn keys(&self) -> Vec<i32> {
        self.iter().copied().collect()
    }
}

#[cfg(test)]
mod tests {
    use super::{OrderedSet, skip_list::SkipList, sorted_list::SortedList};
    use std::collections::BTreeSet;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> i32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n) as i32
        }
    }

    /// Svaki nivo je uređen i sadrži samo ključeve nižeg nivoa.
    fn check_levels(list: &SkipList) {
        let mut below: BTreeSet<i32> = list.iter().collect();
        for level in 0..list.levels() {
            let keys = list.level(level);
            assert!(!keys.is_empty(), "prazan nivo {level}");
            assert!(keys.windows(2).all(|w| w[0] < w[1]), "nivo {level}");
            assert!(keys.iter().all(|k| below.contains(k)), "nivo {level}");
            below = keys.into_iter().collect();
        }
        for level in list.levels()..20 {
            assert!(list.level(level).is_empty(), "nivo {level} nije prazan");
        }
    }

    fn against_std<S: OrderedSet>(seed: u64, keys: u64, check: impl Fn(&S)) {
        let (mut mine, mut std) = (S::default(), BTreeSet::new());
        let mut random = Random(seed);
        for step in 0..4_000 {
            let key = random.below(keys) - keys as i32 / 2;
            // Prva polovina uglavnom dodaje, druga uglavnom briše.
            let insert = random.below(10) < if step < 2_000 { 7 } else { 3 };
            if insert {
                assert_eq!(mine.insert(key), std.insert(key));
            } else {
                assert_eq!(mine.remove(key), std.remove(&key));
            }
            let other = random.below(keys) - keys as i32 / 2;
            assert_eq!(mine.contains(other), std.contains(&other));
            if step % 50 == 0 {
                assert_eq!(mine.keys(), OrderedSet::keys(&std));
                check(&mine);
            }
        }
        // Brisanje do praznog, pa ponovo.
        for key in OrderedSet::keys(&std) {
            assert!(mine.remove(key));
            check(&mine);
        }
        assert!(mine.keys().is_empty() && !mine.contains(0));
        assert!(mine.insert(0) && mine.contains(0));
    }

    #[test]
    fn same_as_btree_set() {
        for seed in 1..=12 {
            for keys in [5, 60, 1_000] {
                against_std::<SortedList>(seed, keys, |_| {});
                against_std::<SkipList>(seed, keys, check_levels);
            }
        }
    }

    #[test]
    fn extreme_keys() {
        let (mut list, mut skip) = (SortedList::new(), SkipList::new());
        for key in [i32::MAX, i32::MIN, 0] {
            assert!(!list.contains(key) && !skip.contains(key));
            assert!(list.insert(key) && skip.insert(key));
            assert!(!list.insert(key) && !skip.insert(key));
            assert!(list.contains(key) && skip.contains(key));
        }
        assert_eq!(list.keys(), [i32::MIN, 0, i32::MAX]);
        assert_eq!(skip.keys(), [i32::MIN, 0, i32::MAX]);
        assert!(list.remove(i32::MIN) && skip.remove(i32::MIN));
        assert_eq!(list.keys(), skip.keys());
    }

    /// Početni primer sa stranice: isti čvorovi na istim nivoima.
    #[test]
    fn page_example() {
        let mut list = SkipList::new();
        for key in [30, 70, 10, 90, 50, 40, 80, 20, 60] {
            list.insert(key);
        }
        // Visine po redu dodavanja: 1 3 2 1 2 4 1 1 2.
        assert_eq!(list.level(0), [10, 20, 30, 40, 50, 60, 70, 80, 90]);
        assert_eq!(list.level(1), [10, 40, 50, 60, 70]);
        assert_eq!(list.level(2), [40, 70]);
        assert_eq!(list.level(3), [40]);
        assert_eq!(list.levels(), 4);
        assert!(list.contains(80) && !list.contains(85));
    }

    /// Ni uređen ulaz ne kvari oblik: visine ne zavise od ključeva.
    #[test]
    fn each_level_keeps_about_half() {
        let mut list = SkipList::new();
        for key in 0..100_000 {
            list.insert(key);
        }
        for level in 0..8 {
            let (here, up) = (list.level(level), list.level(level + 1));
            let share = up.len() as f64 / here.len() as f64;
            assert!((0.42..0.58).contains(&share), "nivo {level}: {share}");
        }
        assert!((12..=20).contains(&list.levels()), "{}", list.levels());
    }

    /// Oslobođena mesta se koriste ponovo, pa memorija ne raste sama od sebe.
    /// Visina novog čvora ne mora da se poklopi sa obrisanim, pa skip list
    /// sme da zauzme nešto više od najvećeg broja ključeva.
    #[test]
    fn freed_places_are_reused() {
        let mut list = SkipList::new();
        for key in 0..1_000 {
            list.insert(key);
        }
        for key in 0..200_000 {
            assert!(list.remove(key) && list.insert(key + 1_000));
        }
        check_levels(&list);
        assert_eq!(list.keys().len(), 1_000);
        assert!(list.places() < 1_400, "{}", list.places());
    }
}
