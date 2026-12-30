//! LeetCode 437: Path Sum III.
//! https://leetcode.com/problems/path-sum-iii/
//!
//! Koliko puteva u stablu ima zbir vrednosti tačno `target_sum`? Put sme da
//! počne i da se završi bilo gde, ali ide samo naniže, od roditelja ka
//! detetu. Stablo ima od 0 do 1000 čvorova, vrednosti su od -10⁹ do 10⁹, a
//! traženi zbir od -1000 do 1000.

pub mod every_start;
pub mod path_prefixes;
pub mod prefix_map;

use leetcode_types::Tree;

pub type Solver = fn(Tree, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("every_start", every_start::path_sum),
    ("path_prefixes", path_prefixes::path_sum),
    ("prefix_map", prefix_map::path_sum),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::HashMap;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, target: i32, expected: i32) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            let what = format!("{name}: {target}, {before:?}");
            assert_eq!(solve(tree.clone(), target), expected, "{what}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Prazno mesto u zapisu po nivoima; obične vrednosti su do 10⁹.
    const X: i32 = i32::MAX;

    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != X).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Početni primer sa stranice.
    fn sample() -> Tree {
        tree(&[1, 2, 5, 0, 3, -2, -3, 3])
    }

    /// Stablo iz spiska roditelja; `left` bira stranu, a kad je zauzeta,
    /// uzima se druga. Roditelj sa oba deteta ne sme da se ponovi.
    fn build(values: &[i32], parent: &[usize], left: impl Fn(usize) -> bool) -> Tree {
        let nodes: Vec<_> = values
            .iter()
            .map(|&val| Rc::new(RefCell::new(TreeNode::new(val))))
            .collect();
        for i in 1..nodes.len() {
            let mut up = nodes[parent[i]].borrow_mut();
            let on_left = up.right.is_some() || (left(i) && up.left.is_none());
            let spot = if on_left { &mut up.left } else { &mut up.right };
            assert!(spot.is_none(), "roditelj već ima oba deteta");
            *spot = Some(Rc::clone(&nodes[i]));
        }
        nodes.into_iter().next()
    }

    /// Lanac od n čvorova, naizmenično levo i desno.
    fn chain(n: usize, val: impl Fn(usize) -> i32) -> Tree {
        let values: Vec<i32> = (0..n).map(val).collect();
        let parent: Vec<usize> = (0..n).map(|i| i.saturating_sub(1)).collect();
        build(&values, &parent, |i| i % 2 == 0)
    }

    /// Bez stabla i bez rekurzije: od svakog čvora se ide ka korenu i sabira.
    fn by_climbing(values: &[i32], parent: &[usize], target: i32) -> i32 {
        let mut count = 0;
        for mut at in 0..values.len() {
            let mut sum = i128::from(values[at]);
            count += i32::from(sum == i128::from(target));
            while at != 0 {
                at = parent[at];
                sum += i128::from(values[at]);
                count += i32::from(sum == i128::from(target));
            }
        }
        count
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[10, 5, -3, 3, 2, X, 11, 3, -2, X, 1]), 8, 3);
        let second = tree(&[5, 4, 8, 11, X, 13, 4, 7, 2, X, X, 5, 1]);
        check(&second, 22, 3);
        check(&None, 0, 0);
    }

    #[test]
    fn page_example() {
        check(&sample(), 3, 7);
    }

    /// Prazan put se ne broji, a nule produžavaju svaki dobar put.
    #[test]
    fn zeros_and_target_zero() {
        check(&tree(&[1]), 0, 0);
        check(&tree(&[0]), 0, 1);
        check(&tree(&[0, 0, 0]), 0, 5);
        check(&tree(&[1, -1, X, 1, X, -1]), 0, 4);
        check(&tree(&[1, 0, 0]), 1, 3);
    }

    /// Ista dva čvora ne daju dva puta, a put ne sme da skrene kroz koren.
    #[test]
    fn only_downward() {
        check(&tree(&[1, 2, 3]), 6, 0);
        check(&tree(&[1, 2, 3]), 5, 0);
        check(&tree(&[1, 2, 3]), 3, 2);
        check(&tree(&[-2, X, -3]), -5, 1);
    }

    /// U i32 bi se ovaj zbir prelio tačno na nulu, jer je 2³².
    #[test]
    fn sums_over_i32() {
        let billion = 1_000_000_000;
        let values = [billion, billion, 294_967_296, billion, billion];
        assert_eq!(values.iter().map(|&x| i64::from(x)).sum::<i64>(), 1 << 32);
        assert_eq!(values.iter().fold(0_i32, |sum, &x| sum.wrapping_add(x)), 0);
        check(&chain(5, |i| values[i]), 0, 0);
        check(&chain(1_000, |_| billion), 0, 0);
        check(&chain(1_000, |_| -billion), -1_000, 0);
        check(&chain(1_000, |i| [billion, -billion][i % 2]), 0, 250_000);
    }

    /// Najdublje i najšire dozvoljeno stablo; najveći mogući odgovor.
    #[test]
    fn largest_allowed() {
        check(&chain(1_000, |_| 0), 0, 500_500);
        check(&chain(1_000, |_| 1), 1_000, 1);
        check(&chain(1_000, |i| i as i32 + 1), 1_000, 4);
        check(&tree(&[0; 1_000]), 1, 0);
        let depths: i32 = (1..=1_000).map(|i: i32| i.ilog2() as i32 + 1).sum();
        check(&tree(&[0; 1_000]), 0, depths);
    }

    /// Isto kao izabrano, ali bez skidanja pri povratku.
    fn without_undo(tree: &Tree, target: i32) -> i32 {
        fn visit(node: &Tree, sum: i64, target: i64, seen: &mut HashMap<i64, i32>) -> i32 {
            let Some(node) = node else { return 0 };
            let node = node.borrow();
            let sum = sum + i64::from(node.val);
            let here = seen.get(&(sum - target)).copied().unwrap_or(0);
            *seen.entry(sum).or_insert(0) += 1;
            here + visit(&node.left, sum, target, seen) + visit(&node.right, sum, target, seen)
        }
        visit(tree, 0, target.into(), &mut HashMap::from([(0, 1)]))
    }

    /// Brojke koje stranica navodi za zaboravljeno skidanje. Prvi LeetCode
    /// primer tu grešku ne otkriva.
    #[test]
    fn forgotten_undo() {
        assert_eq!(without_undo(&sample(), 3), 10);
        let first = tree(&[10, 5, -3, 3, 2, X, 11, 3, -2, X, 1]);
        assert_eq!(without_undo(&first, 8), 3);
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..4_000 {
            let n = if round < 20 { 600 } else { next(16) };
            let span = [0, 1, 5, 40][round % 4];
            let scale = [1, 1, 20_000_000][round % 3];
            let values: Vec<i32> = (0..n)
                .map(|_| (next(2 * span + 1) as i32 - span as i32) * scale)
                .collect();
            // Mali izbor daje duboka, a veliki plitka stabla.
            let reach = [1, 3, 1_000][round % 3];
            let mut kids = vec![0; n];
            let mut parent = vec![0; n];
            for i in 1..n {
                let free: Vec<usize> = (0..i).rev().filter(|&p| kids[p] < 2).collect();
                parent[i] = free[next(free.len().min(reach))];
                kids[parent[i]] += 1;
            }
            let sides = next(1 << 16);
            let tree = build(&values, &parent, |i| sides >> (i % 16) & 1 == 0);
            let near = next(21) as i32 - 10;
            for target in [0, near, near * 100] {
                check(&tree, target, by_climbing(&values, &parent, target));
            }
        }
    }
}
