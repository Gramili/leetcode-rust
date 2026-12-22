//! LeetCode 142: Linked List Cycle II.
//! https://leetcode.com/problems/linked-list-cycle-ii/
//!
//! Ako lista ima krug, vrati čvor u kom krug počinje, a inače `None`.
//! LeetCode ovaj zadatak nema u Rustu, jer se sa `Option<Box<ListNode>>`
//! krug ne može napraviti; potpis je prevod njegovog, sa `CycleList` iz
//! `leetcode_types`.

pub mod brent;
pub mod floyd;
pub mod hash_set;
pub mod rescan;

use leetcode_types::CycleList;

pub type Solver = fn(CycleList) -> CycleList;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("rescan", rescan::detect_cycle),
    ("hash_set", hash_set::detect_cycle),
    ("floyd", floyd::detect_cycle),
    ("brent", brent::detect_cycle),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{cycle_free, cycle_index, cycle_list_from};

    fn check(values: &[i32], pos: i32) {
        for (name, solve) in SOLUTIONS {
            let head = cycle_list_from(values, pos);
            let got = solve(head.clone());
            // Odgovor mora da bude baš čvor iz liste, ne čvor iste vrednosti.
            let at = cycle_index(&head, &got);
            let empty = got.is_none();
            drop(got);
            // Veze su jake, pa krug mora da se raskine.
            cycle_free(&head);
            let expected = usize::try_from(pos).ok();
            assert_eq!(at, expected, "{name}: {values:?}, pos = {pos}");
            assert_eq!(empty, pos < 0, "{name}: čvor van liste");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 2, 0, -4], 1);
        check(&[1, 2], 0);
        check(&[1], -1);
    }

    #[test]
    fn edge_cases() {
        check(&[], -1);
        check(&[1], 0); // čvor pokazuje sam na sebe
        check(&[1, 2], 1);
        check(&[1, 2], -1);
        check(&[5, 5, 5, 5], 2); // vrednost ne kaže koji je čvor
        check(&[5, 5, 5, 5], 3);
        check(&[-100_000, 100_000], 0);
    }

    #[test]
    fn largest_lists() {
        let values: Vec<i32> = (0..10_000).collect();
        for pos in [-1, 0, 1, 5_000, 9_998, 9_999] {
            check(&values, pos);
        }
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let length = next(60) as usize;
            let values: Vec<i32> = (0..length).map(|_| next(5) as i32).collect();
            let pos = if length == 0 || next(3) == 0 {
                -1
            } else {
                next(length as u64) as i32
            };
            check(&values, pos);
        }
    }
}
