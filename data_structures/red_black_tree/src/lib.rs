//! Uređen skup kao binarno stablo, na tri načina: bez ispravljanja, sa
//! pravljenjem iznova i crveno-crno, koje se ispravlja samo oko izmene.

pub mod rebuilt;
pub mod red_black;
pub mod search_tree;

/// Zajednički oblik, za testove i merenje.
pub trait OrderedSet: Default {
    fn insert(&mut self, key: i32) -> bool;
    fn remove(&mut self, key: i32) -> bool;
    fn contains(&self, key: i32) -> bool;
    fn keys(&self) -> Vec<i32>;
}

macro_rules! ordered_set {
    ($($name:ty),*) => {$(
        impl OrderedSet for $name {
            fn insert(&mut self, key: i32) -> bool {
                self.insert(key)
            }
            fn remove(&mut self, key: i32) -> bool {
                self.remove(key)
            }
            fn contains(&self, key: i32) -> bool {
                self.contains(key)
            }
            fn keys(&self) -> Vec<i32> {
                self.to_vec()
            }
        }
    )*};
}
ordered_set!(
    search_tree::SearchTree,
    rebuilt::RebuiltTree,
    red_black::RedBlackTree
);

/// Merilo: uređen skup iz standardne biblioteke.
impl OrderedSet for std::collections::BTreeSet<i32> {
    fn insert(&mut self, key: i32) -> bool {
        self.insert(key)
    }
    fn remove(&mut self, key: i32) -> bool {
        self.remove(&key)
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
    use super::{
        OrderedSet, rebuilt::RebuiltTree, red_black::RedBlackTree, search_tree::SearchTree,
    };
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

    /// Vraća broj crnih na putu do dna ispod `at`, i usput proverava sva
    /// pravila: boje, veze ka roditelju i redosled ključeva.
    fn blacks(tree: &RedBlackTree, at: u32, low: i64, high: i64) -> usize {
        let node = &tree.nodes[at];
        if at == 0 {
            assert!(!node.red && node.kids == [0, 0], "čvor 0 je promenjen");
            return 0;
        }
        let key = i64::from(node.key);
        assert!(low < key && key < high, "redosled kod {key}");
        for kid in node.kids.into_iter().filter(|&kid| kid != 0) {
            assert_eq!(tree.nodes[kid].up, at, "veza ka roditelju");
            assert!(!node.red || !tree.nodes[kid].red, "dva crvena: {key}");
        }
        let left = blacks(tree, node.kids[0], low, key);
        let right = blacks(tree, node.kids[1], key, high);
        assert_eq!(left, right, "broj crnih ispod {key}");
        left + usize::from(!node.red)
    }

    fn check_rules(tree: &RedBlackTree, count: usize) {
        assert!(!tree.nodes[tree.root].red, "koren je crven");
        assert_eq!(tree.nodes[tree.root].up, 0);
        blacks(tree, tree.root, i64::MIN, i64::MAX);
        // Visina najviše 2 · log2(n + 1).
        let limit = 2.0 * ((count + 1) as f64).log2();
        assert!(tree.height() as f64 <= limit + 1e-9, "previsoko");
    }

    /// Dodavanja i brisanja izmešana, a posle svake izmene `check`.
    fn against_std<S: OrderedSet>(seed: u64, keys: u64, check: impl Fn(&S, usize)) {
        let (mut mine, mut std) = (S::default(), BTreeSet::new());
        let mut random = Random(seed);
        assert!(!mine.contains(0) && !mine.remove(0) && mine.keys().is_empty());
        for step in 0..3_000 {
            let key = random.below(keys) - (keys / 2) as i32;
            // Skup naizmenično raste i opada, skoro do praznog.
            let grow = if step / 500 % 2 == 0 { 7 } else { 2 };
            if random.below(10) < grow {
                assert_eq!(mine.insert(key), std.insert(key), "{key}");
            } else {
                assert_eq!(mine.remove(key), std.remove(&key), "{key}");
            }
            check(&mine, std.len());
            let other = random.below(keys) - (keys / 2) as i32;
            assert_eq!(mine.contains(other), std.contains(&other));
            if step % 25 == 0 {
                assert_eq!(mine.keys(), OrderedSet::keys(&std));
            }
        }
        for key in OrderedSet::keys(&std) {
            assert!(mine.remove(key) && !mine.contains(key));
            std.remove(&key);
            check(&mine, std.len());
        }
        assert!(mine.keys().is_empty());
    }

    #[test]
    fn same_as_btree_set() {
        for seed in 1..=4 {
            for keys in [5, 60, 1_000, 1 << 31] {
                against_std::<SearchTree>(seed, keys, |_, _| {});
                against_std::<RebuiltTree>(seed, keys, |_, _| {});
                against_std::<RedBlackTree>(seed, keys, check_rules);
            }
        }
    }

    /// Svaki 37. redosled dodavanja 6 ključeva, i posle svakog svi
    /// redosledi brisanja.
    #[test]
    fn every_order_of_six() {
        fn orders(rest: &mut Vec<i32>, order: &mut Vec<i32>, all: &mut Vec<Vec<i32>>) {
            if rest.is_empty() {
                all.push(order.clone());
            }
            for i in 0..rest.len() {
                order.push(rest.remove(i));
                orders(rest, order, all);
                rest.insert(i, order.pop().unwrap());
            }
        }
        let mut all = Vec::new();
        orders(&mut (0..6).collect(), &mut Vec::new(), &mut all);
        assert_eq!(all.len(), 720);
        for adding in all.iter().step_by(37) {
            for removing in &all {
                let mut tree = RedBlackTree::new();
                for (i, &key) in adding.iter().enumerate() {
                    assert!(tree.insert(key));
                    check_rules(&tree, i + 1);
                }
                for (i, &key) in removing.iter().enumerate() {
                    assert!(tree.remove(key));
                    check_rules(&tree, 5 - i);
                }
            }
        }
    }

    /// Uzlazni ključevi: obično stablo postaje lista, crveno-crno ne.
    #[test]
    fn ascending_keys() {
        let (mut chain, mut tree) = (SearchTree::new(), RedBlackTree::new());
        let mut rebuilt = RebuiltTree::new();
        for key in 0..10_000 {
            chain.insert(key);
            rebuilt.insert(key);
            tree.insert(key);
        }
        assert_eq!(chain.height(), 10_000);
        assert!(rebuilt.height() <= 28);
        check_rules(&tree, 10_000);
        assert_eq!(tree.height(), 24);
        assert_eq!(chain.to_vec(), tree.to_vec());
    }

    /// Mesta obrisanih se koriste ponovo, pa niz čvorova ne raste.
    #[test]
    fn places_are_reused() {
        let mut tree = RedBlackTree::new();
        for key in 0..1_000 {
            tree.insert(key);
            if key >= 100 {
                tree.remove(key - 100);
            }
        }
        assert_eq!(tree.to_vec(), (900..1_000).collect::<Vec<_>>());
        // Najviše 101 ključ odjednom, i čvor 0.
        assert_eq!(tree.nodes.0.len(), 102);
    }

    #[test]
    fn extreme_keys() {
        let mut tree = RedBlackTree::new();
        for key in [i32::MAX, i32::MIN, 0] {
            assert!(!tree.contains(key) && tree.insert(key) && !tree.insert(key));
        }
        assert_eq!(tree.to_vec(), [i32::MIN, 0, i32::MAX]);
        // Čvor 0 ima ključ 0, ali nije ključ skupa.
        assert!(tree.remove(0) && !tree.contains(0) && !tree.remove(0));
    }

    #[test]
    fn node_size() {
        assert_eq!(size_of::<crate::red_black::Node>(), 20);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<S: OrderedSet>() -> S {
            let mut set = S::default();
            for key in [10, 20, 30, 40, 50, 60, 70, 80, 75] {
                assert!(set.insert(key));
            }
            for key in [10, 30] {
                assert!(set.remove(key));
            }
            assert!(set.contains(80));
            assert_eq!(set.keys(), [20, 40, 50, 60, 70, 75, 80]);
            set
        }
        assert_eq!(run::<SearchTree>().height(), 7);
        run::<RebuiltTree>();
        check_rules(&run::<RedBlackTree>(), 7);
    }
}
