//! LeetCode 46: Permutations.
//! https://leetcode.com/problems/permutations/
//!
//! Svi redosledi datih brojeva. Brojevi su međusobno različiti.

pub mod heap;
pub mod insert_everywhere;
pub mod next_order;
pub mod swap_in_place;
pub mod used_marks;

pub type Solver = fn(Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("insert_everywhere", insert_everywhere::permute),
    ("used_marks", used_marks::permute),
    ("swap_in_place", swap_in_place::permute),
    ("next_order", next_order::permute),
    ("heap", heap::permute),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled rezultata nije propisan, pa se poredi sortiran.
    fn check(nums: &[i32], expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            let mut got = solve(nums.to_vec());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[1, 2, 3],
            &[
                &[1, 2, 3],
                &[1, 3, 2],
                &[2, 1, 3],
                &[2, 3, 1],
                &[3, 1, 2],
                &[3, 2, 1],
            ],
        );
        check(&[0, 1], &[&[0, 1], &[1, 0]]);
        check(&[1], &[&[1]]);
    }

    /// Polazni niz ne mora da bude sortiran, a brojevi smeju da budu negativni.
    #[test]
    fn unsorted_and_negative() {
        check(&[10, -10], &[&[-10, 10], &[10, -10]]);
        check(
            &[3, -1, 2],
            &[
                &[-1, 2, 3],
                &[-1, 3, 2],
                &[2, -1, 3],
                &[2, 3, -1],
                &[3, -1, 2],
                &[3, 2, -1],
            ],
        );
    }

    /// Svih n! ih je, svi su različiti, i svaki ima tačno polazne brojeve.
    #[test]
    fn every_length() {
        for n in 1..=8 {
            let nums: Vec<i32> = (0..n).map(|k| (k * 7 + 3) % 17 - 8).collect();
            let mut sorted = nums.clone();
            sorted.sort_unstable();
            for (name, solve) in SOLUTIONS {
                let mut got = solve(nums.clone());
                assert_eq!(got.len(), (1..=n as usize).product(), "{name} {n}");
                got.sort_unstable();
                assert!(got.windows(2).all(|w| w[0] != w[1]), "{name} {n}");
                for mut order in got {
                    order.sort_unstable();
                    assert_eq!(order, sorted, "{name} {n}");
                }
            }
        }
    }

    /// Ono po čemu je Hipov algoritam poznat: susedi se razlikuju na dva mesta.
    #[test]
    fn heap_makes_one_swap_per_order() {
        for n in 2..=7 {
            let all = heap::permute((0..n).collect());
            for pair in all.windows(2) {
                let moved = pair[0].iter().zip(&pair[1]).filter(|(a, b)| a != b);
                assert_eq!(moved.count(), 2, "{pair:?}");
            }
        }
    }
}
