//! LeetCode 141: Linked List Cycle.
//! https://leetcode.com/problems/linked-list-cycle/
//!
//! Da li povezana lista ima krug, to jest da li se iz nekog čvora prateći
//! `next` stiže ponovo u njega? LeetCode ovaj zadatak nema u Rustu, jer se
//! sa `Option<Box<ListNode>>` krug ne može napraviti; potpis je prevod
//! njegovog, sa `CycleList` iz `leetcode_types`.

pub mod brent;
pub mod floyd;
pub mod hash_set;
pub mod step_limit;

use leetcode_types::CycleList;

pub type Solver = fn(CycleList) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("hash_set", hash_set::has_cycle),
    ("step_limit", step_limit::has_cycle),
    ("floyd", floyd::has_cycle),
    ("brent", brent::has_cycle),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{cycle_free, cycle_list_from};

    fn check(values: &[i32], pos: i32) {
        for (name, solve) in SOLUTIONS {
            let head = cycle_list_from(values, pos);
            let got = solve(head.clone());
            // Veze su jake, pa krug mora da se raskine, a duga lista bez
            // kruga bi se inače oslobađala rekurzivno.
            cycle_free(&head);
            assert_eq!(got, pos >= 0, "{name}: {values:?}, pos = {pos}");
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
        check(&[5, 5, 5, 5], -1); // iste vrednosti, a kruga nema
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
