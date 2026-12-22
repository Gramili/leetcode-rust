//! LeetCode 52: N-Queens II.
//! https://leetcode.com/problems/n-queens-ii/
//!
//! Na koliko načina n dama može da stane na tablu n × n, a da se ne gledaju.

pub mod bitmask;
pub mod compare_queens;
pub mod memo;
pub mod mirror;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("compare_queens", compare_queens::total_n_queens),
    ("bitmask", bitmask::total_n_queens),
    ("memo", memo::total_n_queens),
    ("mirror", mirror::total_n_queens),
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(4), 2, "{name}");
            assert_eq!(solve(1), 1, "{name}");
        }
    }

    /// Poznat niz brojeva (OEIS A000170), i malo preko granice zadatka.
    #[test]
    fn known_counts() {
        let known = [1, 0, 0, 2, 10, 4, 40, 92, 352, 724];
        for (n, count) in (1..).zip(known) {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n), count, "{name}: n = {n}");
            }
        }
    }
}
