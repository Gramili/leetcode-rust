//! LeetCode 108: Convert Sorted Array to Binary Search Tree.
//! https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/
//!
//! Od strogo rastućeg niza napravi uravnoteženo stablo pretrage.
//! Ispravnih stabala ima više, pa testovi proveravaju osobine.

pub mod heap_shape;
pub mod range_queue;
pub mod recursive;
pub mod right_edge;

use leetcode_types::Tree;

pub type Solver = fn(Vec<i32>) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("right_edge", right_edge::sorted_array_to_bst),
    ("range_queue", range_queue::sorted_array_to_bst),
    ("heap_shape", heap_shape::sorted_array_to_bst),
    ("recursive", recursive::sorted_array_to_bst),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{tree_from, tree_to_vec};
    use std::rc::Rc;

    /// Visina stabla; usput upisuje vrednosti redom i proverava visine
    /// podstabala i da li svaki čvor ima tačno jednog vlasnika.
    fn inspect(tree: &Tree, order: &mut Vec<i32>) -> Result<usize, String> {
        let Some(node) = tree else { return Ok(0) };
        if Rc::strong_count(node) != 1 {
            return Err("ostao je dodatni vlasnik".into());
        }
        let node = node.borrow();
        let left = inspect(&node.left, order)?;
        order.push(node.val);
        let right = inspect(&node.right, order)?;
        if left.abs_diff(right) > 1 {
            return Err(format!("čvor {}: visine {left} i {right}", node.val));
        }
        Ok(1 + left.max(right))
    }

    /// Za n čvorova niže stablo ne postoji.
    fn lowest(n: usize) -> usize {
        (usize::BITS - n.leading_zeros()) as usize
    }

    fn check(nums: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let tree = solve(nums.to_vec());
            let mut order = Vec::new();
            let height = inspect(&tree, &mut order).unwrap_or_else(|e| panic!("{name}: {e}"));
            assert_eq!(order, nums, "{name}");
            // Uravnoteženo ne znači najniže: tu garanciju nema samo
            // dodavanje uz rotacije.
            if name != "right_edge" {
                assert_eq!(height, lowest(nums.len()), "{name}: {}", nums.len());
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[-10, -3, 0, 5, 9]);
        check(&[1, 3]);
        // Baš odgovor koji stoji u tekstu prvog primera.
        let shown = [Some(0), Some(-3), Some(9), Some(-10), None, Some(5)];
        let tree = recursive::sorted_array_to_bst(vec![-10, -3, 0, 5, 9]);
        assert_eq!(tree_to_vec(&tree), shown);
        assert_eq!(tree, tree_from(&shown));
    }

    /// Sve dužine do 1.000, među njima i prazan niz, koji zadatak ne daje.
    #[test]
    fn every_short_length() {
        for n in 0..=1_000 {
            check(&(0..n).map(|x| 3 * x - 500).collect::<Vec<_>>());
        }
    }

    #[test]
    fn largest_input() {
        check(&(-10_000..0).collect::<Vec<_>>());
        check(&(1..=10_000).collect::<Vec<_>>());
    }

    #[test]
    fn random_values() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..2_000 {
            let mut nums: Vec<i32> = (0..next(60))
                .map(|_| next(20_001) as i32 - 10_000)
                .collect();
            nums.sort_unstable();
            nums.dedup();
            check(&nums);
            // Red i rekurzija dele isečke na istom mestu, pa je i stablo isto.
            assert_eq!(
                recursive::sorted_array_to_bst(nums.clone()),
                range_queue::sorted_array_to_bst(nums)
            );
        }
    }

    /// Gomila poslednji nivo puni sleva, a rekurzija ne.
    #[test]
    fn shapes_differ() {
        let flat = |solve: Solver| tree_to_vec(&solve((1..=10).collect()));
        let heap = flat(heap_shape::sorted_array_to_bst);
        assert!(heap.iter().all(Option::is_some) && heap.len() == 10);
        assert!(flat(recursive::sorted_array_to_bst).contains(&None));
    }

    /// Najviše koliko stablo sa rotacijama ode iznad najmanje visine.
    #[test]
    fn right_edge_height() {
        for n in 1..=3_000 {
            let tree = right_edge::sorted_array_to_bst((0..n).collect());
            let height = inspect(&tree, &mut Vec::new()).unwrap();
            assert!(height <= lowest(n as usize) + 1, "{n}: {height}");
        }
    }
}
