//! LeetCode 62: Unique Paths.
//! https://leetcode.com/problems/unique-paths/
//!
//! Koliko ima puteva od gornjeg levog do donjeg desnog ugla tabele m x n,
//! ako se ide samo udesno i nadole.

pub mod binomial;
pub mod brute_force;
pub mod memo;
pub mod one_row;

pub type Solver = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::unique_paths),
    ("memo", memo::unique_paths),
    ("one_row", one_row::unique_paths),
    ("binomial", binomial::unique_paths),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(m: i32, n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // Gruba sila pravi onoliko poziva koliko ima puteva.
            if name != "brute_force" || expected <= 3_000_000 {
                assert_eq!(solve(m, n), expected, "{name}: {m} x {n}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, 7, 28);
        check(3, 2, 3);
        check(7, 3, 28);
        check(3, 3, 6);
    }

    #[test]
    fn one_line() {
        check(1, 1, 1);
        check(1, 100, 1);
        check(100, 1, 1);
    }

    #[test]
    fn two_lines() {
        // Bira se samo u kojoj koloni se silazi.
        check(2, 100, 100);
        check(100, 2, 100);
    }

    #[test]
    fn close_to_the_limit() {
        check(17, 17, 601_080_390);
        check(7, 100, 1_609_344_100);
        check(100, 7, 1_609_344_100);
        check(16, 19, 1_037_158_320);
    }

    /// Sve tabele čiji odgovor staje u granicu zadatka, prema Paskalovom
    /// trouglu računatom u u128.
    #[test]
    fn every_allowed_table() {
        let mut ways = vec![vec![1_u128; 101]; 101];
        for m in 1..=100 {
            for n in 1..=100 {
                if m > 1 && n > 1 {
                    // Preko 10^18 tačan broj nije važan, samo da je prevelik.
                    let sum = ways[m - 1][n] + ways[m][n - 1];
                    ways[m][n] = sum.min(1_000_000_000_000_000_000);
                }
                if ways[m][n] <= 2_000_000_000 {
                    for (name, solve) in SOLUTIONS {
                        if name != "brute_force" || ways[m][n] < 2_000 {
                            let got = solve(m as i32, n as i32);
                            assert_eq!(got as u128, ways[m][n], "{name} {m} {n}");
                        }
                    }
                }
            }
        }
    }
}
