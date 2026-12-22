//! LeetCode 60: Permutation Sequence.
//! https://leetcode.com/problems/permutation-sequence/
//!
//! Koji je k-ti po redu od svih n! redosleda cifara od 1 do n?

pub mod from_the_right;
pub mod next_order;
pub mod packed_digits;
pub mod skip_blocks;

pub type Solver = fn(i32, i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("next_order", next_order::get_permutation),
    ("skip_blocks", skip_blocks::get_permutation),
    ("from_the_right", from_the_right::get_permutation),
    ("packed_digits", packed_digits::get_permutation),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, k: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n, k), expected, "{name}: n = {n}, k = {k}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, 3, "213");
        check(4, 9, "2314");
        check(3, 1, "123");
    }

    /// Prvi, poslednji, i oni na granici bloka: tu se vidi da li je
    /// brojanje krenulo od nule ili od jedan.
    #[test]
    fn edges() {
        check(1, 1, "1");
        check(2, 2, "21");
        check(3, 2, "132");
        check(3, 6, "321");
        check(9, 1, "123456789");
        check(9, 40_320, "198765432");
        check(9, 40_321, "213456789");
        check(9, 362_880, "987654321");
    }

    /// Za svako k, redom: rezultati rastu i svaki ima sve cifre.
    #[test]
    fn every_place() {
        for (name, solve) in SOLUTIONS {
            for n in 1..=6 {
                let count: i32 = (1..=n).product();
                let all: Vec<String> = (1..=count).map(|k| solve(n, k)).collect();
                assert!(all.windows(2).all(|w| w[0] < w[1]), "{name} {n}");
                for order in all {
                    let mut digits: Vec<char> = order.chars().collect();
                    digits.sort_unstable();
                    assert!(digits.into_iter().eq(('1'..).take(n as usize)));
                }
            }
        }
    }

    #[test]
    fn fast_ones_agree_on_nine() {
        for k in (1..=362_880).step_by(97) {
            let expected = skip_blocks::get_permutation(9, k);
            assert_eq!(from_the_right::get_permutation(9, k), expected);
            assert_eq!(packed_digits::get_permutation(9, k), expected);
        }
    }
}
