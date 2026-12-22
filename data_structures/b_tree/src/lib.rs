//! Uređen skup celih brojeva, napravljen od nule na tri načina: uređen niz,
//! binarno stablo pretrage i B-stablo. Brisanje nije napisano.

pub mod b_tree;
pub mod search_tree;
pub mod sorted_vec;

/// Širina čvora u merenju: 16 ključeva od po 4 bajta je 64 bajta, koliko
/// procesor donese jednim čitanjem memorije.
pub const WIDTH: usize = 16;

/// Zajednički oblik, za testove i merenje.
pub trait OrderedSet: Default {
    fn insert(&mut self, key: i32) -> bool;
    fn contains(&self, key: i32) -> bool;
    fn keys(&self) -> Vec<i32>;
}

macro_rules! ordered_set {
    () => {
        fn insert(&mut self, key: i32) -> bool {
            self.insert(key)
        }
        fn contains(&self, key: i32) -> bool {
            self.contains(key)
        }
        fn keys(&self) -> Vec<i32> {
            self.to_vec()
        }
    };
}
impl OrderedSet for sorted_vec::SortedVec {
    ordered_set!();
}
impl OrderedSet for search_tree::SearchTree {
    ordered_set!();
}
impl<const M: usize> OrderedSet for b_tree::BTree<M> {
    ordered_set!();
}

/// Merilo: uređen skup iz standardne biblioteke.
impl OrderedSet for std::collections::BTreeSet<i32> {
    fn insert(&mut self, key: i32) -> bool {
        self.insert(key)
    }
    fn contains(&self, key: i32) -> bool {
        self.contains(&key)
    }
    fn keys(&self) -> Vec<i32> {
        self.iter().copied().collect()
    }
}

#[cfg(test)]
mod tests {
    use super::{OrderedSet, b_tree::BTree, search_tree::SearchTree, sorted_vec::SortedVec};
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

    /// Popunjenost, broj dece, redosled; `levels` uz to garantuje da su svi
    /// listovi na istoj dubini, jer se inače broj čvorova ne bi složio.
    fn check_shape<const M: usize>(tree: &BTree<M>) {
        let levels = tree.levels();
        for (depth, row) in levels.iter().enumerate() {
            for node in row {
                assert!(node.len() < M, "prepun čvor");
                assert!(depth == 0 || node.len() >= M / 2 - 1, "prazan čvor");
                assert!(node.windows(2).all(|w| w[0] < w[1]), "red u čvoru");
            }
            let kids = levels.get(depth + 1).map_or(0, Vec::len);
            let slots: usize = row.iter().map(|node| node.len() + 1).sum();
            assert!(kids == 0 || kids == slots, "listovi nisu na istoj dubini");
        }
        assert!(tree.keys().windows(2).all(|w| w[0] < w[1]), "red u stablu");
        // Najmanje popunjeno stablo visine h ima 2·(M/2)^(h-1) - 1 ključeva.
        let least = 2 * (M / 2).pow(levels.len() as u32 - 1) - 1;
        assert!(levels.len() == 1 || tree.keys().len() >= least, "previsoko");
    }

    fn against_std<S: OrderedSet>(seed: u64, keys: u64, check: impl Fn(&S)) {
        let (mut mine, mut std) = (S::default(), BTreeSet::new());
        let mut random = Random(seed);
        assert!(!mine.contains(0) && mine.keys().is_empty());
        for step in 0..2_000 {
            let key = random.below(keys) - (keys / 2) as i32;
            assert_eq!(mine.insert(key), std.insert(key), "{key}");
            let other = random.below(keys) - (keys / 2) as i32;
            assert_eq!(mine.contains(other), std.contains(&other));
            if step % 25 == 0 {
                assert_eq!(mine.keys(), OrderedSet::keys(&std));
                check(&mine);
            }
        }
        assert_eq!(mine.keys(), OrderedSet::keys(&std));
    }

    #[test]
    fn same_as_btree_set() {
        for seed in 1..=10 {
            for keys in [5, 60, 1_000, 1 << 31] {
                against_std::<SortedVec>(seed, keys, |_| {});
                against_std::<SearchTree>(seed, keys, |_| {});
                against_std::<BTree<4>>(seed, keys, check_shape);
                against_std::<BTree<6>>(seed, keys, check_shape);
                against_std::<BTree<16>>(seed, keys, check_shape);
            }
        }
    }

    #[test]
    fn extreme_keys() {
        fn check<S: OrderedSet>() {
            let mut set = S::default();
            for key in [i32::MAX, i32::MIN, 0] {
                assert!(!set.contains(key) && set.insert(key));
                assert!(set.contains(key) && !set.insert(key));
            }
            assert_eq!(set.keys(), [i32::MIN, 0, i32::MAX]);
        }
        check::<SortedVec>();
        check::<SearchTree>();
        check::<BTree<4>>();
    }

    /// Početni primer sa stranice: isti oblici kao na slici.
    #[test]
    fn page_example() {
        let keys = [10, 20, 30, 40, 50, 60, 70, 80, 90, 15];
        let (mut wide, mut narrow) = (BTree::<4>::new(), SearchTree::new());
        for key in keys {
            wide.insert(key);
            narrow.insert(key);
        }
        let shape: [&[&[i32]]; 3] = [
            &[&[40]],
            &[&[20], &[60]],
            &[&[10, 15], &[30], &[50], &[70, 80, 90]],
        ];
        assert_eq!(wide.levels(), shape);
        assert_eq!(narrow.height(), 9);
        assert!(wide.contains(80) && narrow.contains(80));
    }

    /// Uzlazni ključevi: binarno stablo postaje lista, B-stablo ostaje nisko.
    #[test]
    fn ascending_keys() {
        let (mut wide, mut narrow) = (BTree::<16>::new(), SearchTree::new());
        for key in 0..20_000 {
            wide.insert(key);
            narrow.insert(key);
        }
        check_shape(&wide);
        assert_eq!(narrow.height(), 20_000);
        assert_eq!(wide.levels().len(), 5);
        assert_eq!(narrow.keys(), wide.keys());
    }

    /// Nasumičan redosled binarnom stablu odgovara: duboko je nekoliko puta
    /// više od log n, ali ni blizu n.
    #[test]
    fn random_order_is_kind_to_the_binary_tree() {
        let (mut tree, mut random) = (SearchTree::new(), Random(7));
        while tree.keys().len() < 10_000 {
            for _ in 0..1_000 {
                tree.insert(random.below(1 << 30));
            }
        }
        assert!((14..50).contains(&tree.height()), "{}", tree.height());
    }
}
