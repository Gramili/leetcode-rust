//! LeetCode 366: Find Leaves of Binary Tree.
//! https://leetcode.com/problems/find-leaves-of-binary-tree/
//!
//! Skini sve listove binarnog stabla, pa sve listove onoga što ostane, i tako
//! dok stabla ima. Vrati vrednosti po krugovima; redosled unutar kruga nije
//! bitan. Stablo ima od 1 do 100 čvorova, sa vrednostima od -100 do 100.

pub mod child_counts;
pub mod heights;
pub mod peel;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("peel", peel::find_leaves),
    ("child_counts", child_counts::find_leaves),
    ("heights", heights::find_leaves),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Redosled unutar kruga je slobodan, pa se porede uređeni krugovi.
    fn sorted(mut rounds: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        rounds.iter_mut().for_each(|round| round.sort_unstable());
        rounds
    }

    fn check(values: &[Option<i32>], expected: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            let rounds = sorted(solve(tree_from(values)));
            assert_eq!(rounds, expected, "{name}: {values:?}");
        }
    }

    /// Zapis po nivoima, gde je -1 prazno mesto.
    fn spots(values: &[i32]) -> Vec<Option<i32>> {
        values.iter().map(|&x| (x != -1).then_some(x)).collect()
    }

    /// Lanac od n čvorova sa vrednostima 1..=n od vrha, naizmenično
    /// levo i desno.
    fn chain(n: i32) -> Tree {
        (1..=n).rev().fold(None, |child, val| {
            let mut node = TreeNode::new(val);
            if val % 2 == 0 {
                node.left = child;
            } else {
                node.right = child;
            }
            Some(Rc::new(RefCell::new(node)))
        })
    }

    #[test]
    fn leetcode_examples() {
        check(&spots(&[1, 2, 3, 4, 5]), &[vec![3, 4, 5], vec![2], vec![1]]);
        check(&spots(&[1]), &[vec![1]]);
    }

    #[test]
    fn small_cases() {
        check(&[], &[]);
        check(&spots(&[1, 2]), &[vec![2], vec![1]]);
        check(&spots(&[1, -1, 2]), &[vec![2], vec![1]]);
        // čvor 3 je na dubini 2, a otpada u prvom krugu
        check(
            &spots(&[1, 2, 3, 4, -1, -1, -1, 5]),
            &[vec![3, 5], vec![4], vec![2], vec![1]],
        );
        // iste vrednosti ostaju odvojene
        check(&spots(&[7, 7, 7]), &[vec![7, 7], vec![7]]);
    }

    #[test]
    fn largest_allowed() {
        let expected: Vec<Vec<i32>> = (1..=100).rev().map(|val| vec![val]).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(chain(100)), expected, "{name}");
        }
        // potpuno stablo: 50 listova, pa 25, 13, 6, 3, 2, 1
        let full: Vec<_> = (1..=100).map(Some).collect();
        for (name, solve) in SOLUTIONS {
            let sizes: Vec<_> = solve(tree_from(&full)).iter().map(Vec::len).collect();
            assert_eq!(sizes, [50, 25, 13, 6, 3, 2, 1], "{name}");
        }
    }

    /// Skidanje listova uništi stablo, a druga dva ga samo čitaju.
    #[test]
    fn who_changes_the_tree() {
        let values = spots(&[1, 2, 3, 4, 5]);
        for (name, solve) in SOLUTIONS {
            let tree = tree_from(&values);
            solve(tree.clone());
            let left = tree_to_vec(&tree);
            if name == "peel" {
                assert_eq!(left, [Some(1)]);
            } else {
                assert_eq!(left, values, "{name}");
            }
        }
    }

    /// Bez rekurzije: 1.000 puta dublje od granice. I samo oslobađanje
    /// lanca je rekurzivno, pa se on na kraju rastavi u petlji.
    #[test]
    fn far_deeper_than_allowed() {
        let n = 100_000;
        let tree = chain(n);
        let rounds = child_counts::find_leaves(tree.clone());
        let mut rest = tree;
        while let Some(link) = rest {
            let mut node = link.borrow_mut();
            rest = node.left.take().or_else(|| node.right.take());
        }
        assert_eq!(rounds.len(), n as usize);
        assert_eq!((&rounds[0][..], &rounds[99_999][..]), (&[n][..], &[1][..]));
    }

    /// Uzor: krug je dužina najdužeg puta naniže, izmerena preko puteva od
    /// korena, bez koda iz rešenja.
    #[test]
    fn random_trees() {
        fn paths(tree: &Tree, path: String, out: &mut Vec<(String, i32)>) {
            if let Some(node) = tree {
                let node = node.borrow();
                paths(&node.left, format!("{path}L"), out);
                paths(&node.right, format!("{path}R"), out);
                out.push((path, node.val));
            }
        }
        fn grow(n: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
            if n == 0 {
                return None;
            }
            let left = next(n);
            let mut node = TreeNode::new(next(201) as i32 - 100);
            node.left = grow(left, next);
            node.right = grow(n - 1 - left, next);
            Some(Rc::new(RefCell::new(node)))
        }
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..4_000 {
            let n = 1 + next(20);
            let tree = grow(n, &mut next);
            let mut found = Vec::new();
            paths(&tree, String::new(), &mut found);
            let mut expected = vec![Vec::new(); n];
            for (path, val) in &found {
                let below = found.iter().filter(|(other, _)| other.starts_with(path));
                let round = below.map(|(other, _)| other.len() - path.len()).max();
                expected[round.unwrap()].push(*val);
            }
            expected.retain(|round| !round.is_empty());
            check(&tree_to_vec(&tree), &sorted(expected));
        }
    }
}
