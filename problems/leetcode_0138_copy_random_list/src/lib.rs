//! LeetCode 138: Copy List with Random Pointer.
//! https://leetcode.com/problems/copy-list-with-random-pointer/
//!
//! Napravi duboku kopiju liste u kojoj svaki čvor uz `next` ima i `random`,
//! vezu ka bilo kom čvoru iste liste ili ni ka jednom. LeetCode ovaj
//! zadatak nema u Rustu, pa je potpis prevod njegovog (`RandomNode` iz
//! `leetcode_types`).

pub mod hash_map;
pub mod interleave;
pub mod recursive;
pub mod sorted_addresses;

use leetcode_types::RandomList;

pub type Solver = fn(RandomList) -> RandomList;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("hash_map", hash_map::copy_random_list),
    ("recursive", recursive::copy_random_list),
    ("sorted_addresses", sorted_addresses::copy_random_list),
    ("interleave", interleave::copy_random_list),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{RandomNode, random_list_from, random_list_to_vec};
    use std::cell::RefCell;
    use std::rc::{Rc, Weak};

    fn nodes(head: &RandomList) -> Vec<Rc<RefCell<RandomNode>>> {
        let mut out = Vec::new();
        let mut at = head.clone();
        while let Some(node) = at {
            at = node.borrow().next.clone();
            out.push(node);
        }
        out
    }

    fn check(pairs: &[(i32, Option<usize>)]) {
        for (name, solve) in SOLUTIONS {
            let original = random_list_from(pairs);
            let before = nodes(&original);
            let copy = solve(original.clone());
            // Kopija ima iste vrednosti i iste random, i nijedan random
            // ne vodi u original (to bi dalo usize::MAX).
            assert_eq!(random_list_to_vec(&copy), pairs, "{name}: {pairs:?}");
            // Original je vraćen kakav je bio, sa istim čvorovima.
            assert_eq!(random_list_to_vec(&original), pairs, "{name}: original");
            let after = nodes(&original);
            assert!(after.len() == before.len(), "{name}");
            assert!(
                before.iter().zip(&after).all(|(a, b)| Rc::ptr_eq(a, b)),
                "{name}"
            );
            let twins = nodes(&copy);
            assert!(
                twins
                    .iter()
                    .all(|t| before.iter().all(|o| !Rc::ptr_eq(t, o))),
                "{name}: kopija deli čvorove"
            );
            // Kad kopija nestane, nestanu i svi njeni čvorovi.
            let weak: Vec<Weak<_>> = twins.iter().map(Rc::downgrade).collect();
            drop((twins, copy));
            assert!(
                weak.iter().all(|w| w.upgrade().is_none()),
                "{name}: ostao čvor"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[
            (7, None),
            (13, Some(0)),
            (11, Some(4)),
            (10, Some(2)),
            (1, Some(0)),
        ]);
        check(&[(1, Some(1)), (2, Some(1))]);
        check(&[(3, None), (3, Some(0)), (3, None)]);
        check(&[]);
    }

    #[test]
    fn edge_cases() {
        check(&[(5, None)]);
        // Čvor koji pokazuje na samog sebe.
        check(&[(5, Some(0))]);
        check(&[(-10_000, Some(1)), (10_000, Some(0))]);
        // Svi pokazuju na poslednji, i svi na prvi.
        check(&[(1, Some(3)), (2, Some(3)), (3, Some(3)), (4, Some(3))]);
        check(&[(1, Some(0)), (1, Some(0)), (1, Some(0))]);
    }

    #[test]
    fn longest_lists() {
        let backward: Vec<_> = (0..1_000).map(|i| (i as i32, Some(999 - i))).collect();
        check(&backward);
        let none: Vec<_> = (0..1_000).map(|i| (i, None)).collect();
        check(&none);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..2_000 {
            let n = next(25);
            let pairs: Vec<_> = (0..n)
                .map(|_| {
                    let val = next(11) as i32 - 5;
                    (val, if next(4) == 0 { None } else { Some(next(n)) })
                })
                .collect();
            check(&pairs);
        }
    }
}
