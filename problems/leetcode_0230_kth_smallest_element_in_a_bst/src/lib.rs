//! LeetCode 230: Kth Smallest Element in a BST.
//! https://leetcode.com/problems/kth-smallest-element-in-a-bst/
//!
//! Vrati k-tu najmanju vrednost u binarnom stablu pretrage, brojano od 1.
//! Čvorova je od 1 do 10⁴, k od 1 do broja čvorova, vrednosti od 0 do 10⁴.
//! Dodatno se pita: šta ako se stablo često menja, i k-ti često traži?

pub mod counted_tree;
pub mod full_walk;
pub mod stop_at_k;

use leetcode_types::Tree;

pub type Solver = fn(Tree, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("full_walk", full_walk::kth_smallest),
    ("stop_at_k", stop_at_k::kth_smallest),
    ("counted_tree", counted_tree::kth_smallest),
];

/// Dodatak zadatka: stablo koje se menja, a u svakom čvoru pamti veličinu.
/// Rešenje `counted_tree` ima isti oblik, ali samo pripremu i pitanje.
pub mod changing {
    use leetcode_types::Tree;
    use std::cmp::Ordering;

    struct Node {
        val: i32,
        size: usize,
        left: Link,
        right: Link,
    }
    type Link = Option<Box<Node>>;

    fn size(link: &Link) -> usize {
        link.as_ref().map_or(0, |node| node.size)
    }

    /// `COUNTS` je uvek `true`. Sa `false` veličine ostanu zastarele, a to
    /// služi samo merenju: koliko košta njihovo održavanje pri izmeni.
    #[derive(Default)]
    pub struct CountedTree<const COUNTS: bool = true>(Link);

    impl<const COUNTS: bool> CountedTree<COUNTS> {
        pub fn new(root: &Tree) -> Self {
            fn counted(node: &Tree) -> Link {
                let node = node.as_ref()?.borrow();
                let (left, right) = (counted(&node.left), counted(&node.right));
                Some(Box::new(Node {
                    val: node.val,
                    size: size(&left) + 1 + size(&right),
                    left,
                    right,
                }))
            }
            CountedTree(counted(root))
        }

        pub fn len(&self) -> usize {
            size(&self.0)
        }

        pub fn is_empty(&self) -> bool {
            self.0.is_none()
        }

        /// k-ta najmanja vrednost, brojano od 1.
        pub fn kth(&self, mut k: usize) -> Option<i32> {
            let mut spot = &self.0;
            while let Some(node) = spot {
                let rank = size(&node.left) + 1;
                match k.cmp(&rank) {
                    Ordering::Equal => return Some(node.val),
                    Ordering::Less => spot = &node.left,
                    Ordering::Greater => {
                        k -= rank;
                        spot = &node.right;
                    }
                }
            }
            None
        }

        /// Svaki čvor na putu dobija jedan čvor više ispod sebe.
        pub fn insert(&mut self, val: i32) {
            let mut spot = &mut self.0;
            while let Some(node) = spot {
                if COUNTS {
                    node.size += 1;
                }
                spot = if val < node.val {
                    &mut node.left
                } else {
                    &mut node.right
                };
            }
            *spot = Some(Box::new(Node {
                val,
                size: 1,
                left: None,
                right: None,
            }));
        }

        /// Briše jedno pojavljivanje i vraća da li ga je bilo. Veličine se
        /// smanjuju tek u povratku, kad se zna da je nešto obrisano.
        pub fn remove(&mut self, val: i32) -> bool {
            fn remove<const COUNTS: bool>(spot: &mut Link, val: i32) -> bool {
                let Some(node) = spot else { return false };
                let found = match val.cmp(&node.val) {
                    Ordering::Less => remove::<COUNTS>(&mut node.left, val),
                    Ordering::Greater => remove::<COUNTS>(&mut node.right, val),
                    Ordering::Equal => {
                        let (left, right) = (node.left.take(), node.right.take());
                        *spot = joined::<COUNTS>(left, right);
                        return true;
                    }
                };
                if COUNTS && found {
                    node.size -= 1;
                }
                found
            }

            /// Jedno stablo od dva, kad je levo sve manje od desnog: na vrh
            /// ide najmanji iz desnog.
            fn joined<const COUNTS: bool>(left: Link, right: Link) -> Link {
                match (left, right) {
                    (None, only) | (only, None) => only,
                    (left, Some(right)) => {
                        let (mut top, rest) = take_least::<COUNTS>(right);
                        if COUNTS {
                            top.size = size(&left) + 1 + size(&rest);
                        }
                        (top.left, top.right) = (left, rest);
                        Some(top)
                    }
                }
            }

            fn take_least<const COUNTS: bool>(mut node: Box<Node>) -> (Box<Node>, Link) {
                match node.left.take() {
                    None => {
                        let right = node.right.take();
                        (node, right)
                    }
                    Some(left) => {
                        let (least, rest) = take_least::<COUNTS>(left);
                        node.left = rest;
                        if COUNTS {
                            node.size -= 1;
                        }
                        (least, Some(node))
                    }
                }
            }

            remove::<COUNTS>(&mut self.0, val)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::changing::CountedTree;
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    fn check(tree: &Tree, k: i32, expected: i32) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone(), k), expected, "{name}: {before:?}, {k}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            let root = tree.as_ref().expect("stablo ima bar jedan čvor");
            assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
        }
    }

    /// Nasumično stablo pretrage: rastuće vrednosti se dele redom.
    fn build(values: &[i32], next: &mut impl FnMut(usize) -> usize) -> Tree {
        if values.is_empty() {
            return None;
        }
        let middle = next(values.len());
        let mut node = TreeNode::new(values[middle]);
        node.left = build(&values[..middle], next);
        node.right = build(&values[middle + 1..], next);
        Some(Rc::new(RefCell::new(node)))
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        check(&tree_from(&[s(3), s(1), s(4), None, s(2)]), 1, 1);
        let second = [s(5), s(3), s(6), s(2), s(4), None, None, s(1)];
        check(&tree_from(&second), 3, 3);
    }

    #[test]
    fn edges() {
        check(&tree_from(&[Some(0)]), 1, 0);
        check(&tree_from(&[Some(10_000), Some(0)]), 1, 0);
        check(&tree_from(&[Some(10_000), Some(0)]), 2, 10_000);
    }

    #[test]
    fn every_k_on_random_trees() {
        let mut next = random();
        for _ in 0..1_000 {
            let mut value = -1;
            let values: Vec<i32> = (0..1 + next(24))
                .map(|_| {
                    value += 1 + next(50) as i32;
                    value
                })
                .collect();
            let tree = build(&values, &mut next);
            for (i, &expected) in values.iter().enumerate() {
                check(&tree, i as i32 + 1, expected);
            }
        }
    }

    /// 10⁴ nivoa je najdublje što zadatak dozvoljava. Bez optimizacija je
    /// jedan poziv veći, pa nit ima više steka od uobičajena 2 MB.
    #[test]
    fn largest_chains() {
        fn run() {
            let n = 10_000;
            for to_left in [true, false] {
                // Prvi napravljen čvor je na dnu: levo je to najmanji.
                let mut tree = None;
                for i in 0..n {
                    let mut node = TreeNode::new(if to_left { i } else { n - 1 - i });
                    if to_left {
                        node.left = tree;
                    } else {
                        node.right = tree;
                    }
                    tree = Some(Rc::new(RefCell::new(node)));
                }
                for k in [1, n / 2, n] {
                    check(&tree, k, k - 1);
                }
            }
        }
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(run).expect("nit").join().expect("provera");
    }

    /// Izmene i pitanja izmešani, uz poređenje sa običnim uređenim nizom.
    #[test]
    fn changing_tree_against_sorted_vec() {
        let mut next = random();
        for _ in 0..200 {
            let values: Vec<i32> = (0..10).map(|i| i * 7).collect();
            let mut tree: CountedTree = CountedTree::new(&build(&values, &mut next));
            let mut sorted = values;
            for _ in 0..100 {
                let val = next(80) as i32;
                let at = sorted.partition_point(|&v| v < val);
                if next(2) == 0 {
                    tree.insert(val);
                    sorted.insert(at, val);
                } else {
                    let here = sorted.get(at) == Some(&val);
                    assert_eq!(tree.remove(val), here);
                    if here {
                        sorted.remove(at);
                    }
                }
                assert_eq!(tree.len(), sorted.len());
                assert_eq!(tree.is_empty(), sorted.is_empty());
                let all: Vec<i32> = (1..=sorted.len()).filter_map(|k| tree.kth(k)).collect();
                assert_eq!(all, sorted);
                assert_eq!(tree.kth(0), None);
                assert_eq!(tree.kth(sorted.len() + 1), None);
            }
        }
    }
}
