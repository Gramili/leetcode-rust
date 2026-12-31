//! Skup kome se neki ključevi traže mnogo češće od drugih, na tri načina:
//! uređen niz koji to ne primećuje, i dva stabla koja traženi ključ dižu u
//! koren, od kojih samo jedno (splay) usput skraćuje i put.

pub mod move_to_root;
pub mod sorted;
pub mod splay_tree;

/// Zajednički oblik, za testove i merenje. `contains` traži `&mut self` samo
/// zbog dva stabla koja se menjaju i pri čitanju.
pub trait SearchSet: Default {
    fn insert(&mut self, key: i32) -> bool;
    fn remove(&mut self, key: i32) -> bool;
    fn contains(&mut self, key: i32) -> bool;
    fn keys(&self) -> Vec<i32>;
}

macro_rules! search_set {
    ($($name:ty),*) => {$(
        impl SearchSet for $name {
            fn insert(&mut self, key: i32) -> bool {
                self.insert(key)
            }
            fn remove(&mut self, key: i32) -> bool {
                self.remove(key)
            }
            fn contains(&mut self, key: i32) -> bool {
                (*self).contains(key)
            }
            fn keys(&self) -> Vec<i32> {
                self.to_vec()
            }
        }
    )*};
}
search_set!(
    sorted::Sorted,
    move_to_root::MoveToRoot,
    splay_tree::SplayTree
);

/// Merilo: uređen skup iz standardne biblioteke.
impl SearchSet for std::collections::BTreeSet<i32> {
    fn insert(&mut self, key: i32) -> bool {
        self.insert(key)
    }
    fn remove(&mut self, key: i32) -> bool {
        self.remove(&key)
    }
    fn contains(&mut self, key: i32) -> bool {
        (*self).contains(&key)
    }
    fn keys(&self) -> Vec<i32> {
        self.iter().copied().collect()
    }
}

/// ```compile_fail,E0596
/// use ds_splay_tree::splay_tree::SplayTree;
///
/// // Dva čitaoca ne mogu da dele splay: i pretraga ga menja.
/// fn count(set: &SplayTree, keys: &[i32]) -> usize {
///     keys.iter().filter(|&&key| set.contains(key)).count()
/// }
/// ```
///
/// ```
/// use ds_splay_tree::sorted::Sorted;
///
/// fn count(set: &Sorted, keys: &[i32]) -> usize {
///     keys.iter().filter(|&&key| set.contains(key)).count()
/// }
/// let mut set = Sorted::new();
/// set.insert(5);
/// assert_eq!(count(&set, &[4, 5, 6]), 1);
/// ```
pub mod reading_changes_the_tree {}

#[cfg(test)]
mod tests {
    use super::{SearchSet, move_to_root::MoveToRoot, sorted::Sorted, splay_tree::SplayTree};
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

    fn against_std<S: SearchSet>(seed: u64, range: u64, steps: usize) {
        let mut random = Random(seed);
        let (mut mine, mut plain) = (S::default(), BTreeSet::new());
        for _ in 0..steps {
            let key = random.below(range) - range as i32 / 2;
            match random.below(5) {
                0 | 1 => assert_eq!(mine.insert(key), plain.insert(key)),
                2 => assert_eq!(mine.remove(key), plain.remove(&key)),
                _ => assert_eq!(mine.contains(key), plain.contains(&key)),
            }
        }
        assert_eq!(mine.keys(), plain.keys());
        for key in plain {
            assert!(mine.remove(key));
        }
        assert!(mine.keys().is_empty());
    }

    #[test]
    fn same_as_std() {
        for seed in 1..=20 {
            for range in [1, 2, 3, 8, 60, 1_000] {
                against_std::<Sorted>(seed, range, 2_000);
                against_std::<MoveToRoot>(seed, range, 2_000);
                against_std::<SplayTree>(seed, range, 2_000);
            }
        }
    }

    #[test]
    fn extreme_keys() {
        fn check<S: SearchSet>() {
            let mut set = S::default();
            // Prazan skup nema ni nulu, iako je u čvoru 0 ključ 0.
            assert!(!set.contains(0) && !set.remove(0));
            for key in [i32::MAX, 0, i32::MIN] {
                assert!(set.insert(key) && !set.insert(key));
            }
            assert_eq!(set.keys(), [i32::MIN, 0, i32::MAX]);
        }
        check::<Sorted>();
        check::<MoveToRoot>();
        check::<SplayTree>();
    }

    /// Broj čvorova na najdužem putu.
    macro_rules! height {
        ($set:expr) => {
            $set.deepest().map_or(0, |(_, depth)| depth)
        };
    }

    /// Ključevi dodati uzlazno daju lanac u oba stabla. Traženje redom od
    /// najmanjeg: prosto dizanje u proseku prođe pola lanca, a splay najviše
    /// nekoliko čvorova po ključu.
    #[test]
    fn scanning_in_order() {
        let n = 2_000;
        let (mut simple, mut splay) = (MoveToRoot::new(), SplayTree::new());
        for key in 0..n {
            simple.insert(key);
            splay.insert(key);
        }
        assert_eq!((height!(simple), height!(splay)), (2_000, 2_000));
        let (mut slow, mut quick) = (0, 0);
        for key in 0..n {
            slow += simple.steps(key);
            quick += splay.steps(key);
            assert!(simple.contains(key) && splay.contains(key));
        }
        // Ključ koji je na redu je uvek ispod svih većih od sebe.
        assert!(slow > 1_000 * 2_000, "{slow}");
        assert!(quick < 6 * 2_000, "{quick}");
        // I posle celog kruga prosto dizanje opet ima lanac.
        assert_eq!(height!(simple), 2_000);
    }

    /// Jedna pretraga kroz lanac: visina se kod splaya prepolovi, a kod
    /// prostog dizanja ostane ista.
    #[test]
    fn one_search_halves_the_chain() {
        let (mut simple, mut splay) = (MoveToRoot::new(), SplayTree::new());
        for key in 0..1_000 {
            simple.insert(key);
            splay.insert(key);
        }
        assert!(simple.contains(0) && splay.contains(0));
        assert_eq!((height!(simple), height!(splay)), (1_000, 502));
    }

    /// Amortizovana granica: m pretraga u skupu od n ključeva posećuje
    /// najviše (3 log₂ n + 1) · m + n log₂ n čvorova, ma kakvi upiti bili.
    #[test]
    fn amortized_bound() {
        let n = 1_024;
        for seed in 1..=5 {
            let (mut random, mut set) = (Random(seed), SplayTree::new());
            for key in 0..n {
                set.insert(key);
            }
            let (mut total, m) = (0, 4_000);
            for i in 0..m {
                // Smenjuju se nasumični upiti i najdublji ključ u stablu.
                let key = if i % 2 == 0 {
                    random.below(n as u64)
                } else {
                    set.deepest().unwrap().0
                };
                total += set.steps(key);
                set.contains(key);
            }
            assert!(total <= 31 * m + 10 * n as usize, "{total}");
        }
    }

    /// Traži se samo deset ključeva od 100.000: put zavisi od broja čestih
    /// ključeva, a ne od veličine skupa.
    #[test]
    fn hot_keys_stay_near_the_root() {
        let (mut random, mut set) = (Random(3), SplayTree::new());
        for key in 0..100_000 {
            set.insert(key);
        }
        let hot: Vec<i32> = (0..10).map(|_| random.below(100_000)).collect();
        for &key in &hot {
            set.contains(key);
        }
        let mut total = 0;
        for _ in 0..10_000 {
            let key = hot[random.below(10) as usize];
            total += set.steps(key);
            set.contains(key);
        }
        assert!(total < 60_000, "{total}");
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<S: SearchSet>() -> Vec<bool> {
            let mut set = S::default();
            for key in [10, 20, 30, 40, 50, 60, 70, 80, 90] {
                set.insert(key);
            }
            [10, 10, 20, 10, 85].map(|key| set.contains(key)).to_vec()
        }
        let expected = [true, true, true, true, false];
        assert_eq!(run::<Sorted>(), expected);
        assert_eq!(run::<MoveToRoot>(), expected);
        assert_eq!(run::<SplayTree>(), expected);
    }
}
