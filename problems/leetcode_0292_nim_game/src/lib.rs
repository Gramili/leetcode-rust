//! LeetCode 292: Nim Game.
//! https://leetcode.com/problems/nim-game/
//!
//! Na gomili je n kamenčića. Dvoje naizmenično uzimaju 1, 2 ili 3, a ko
//! uzme poslednji, pobeđuje. Da li prvi igrač pobeđuje kad oboje igraju
//! najbolje moguće? n je od 1 do 2^31 - 1.

pub mod last_three;
pub mod recursion;
pub mod remainder;

pub type Solution = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("recursion", recursion::can_win_nim),
    ("last_three", last_three::can_win_nim),
    ("remainder", remainder::can_win_nim),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(4, false);
        check(1, true);
        check(2, true);
    }

    /// Uzor pamti ishode svih gomila i ne zna ništa o broju 4.
    #[test]
    fn against_table() {
        let mut wins = vec![false];
        for n in 1..=5_000_usize {
            wins.push((1..=n.min(3)).any(|taken| !wins[n - taken]));
        }
        for (n, &expected) in wins.iter().enumerate().skip(1) {
            let n = n as i32;
            if n <= 30 {
                check(n, expected);
            }
            assert_eq!(last_three::can_win_nim(n), expected, "{n}");
            assert_eq!(remainder::can_win_nim(n), expected, "{n}");
        }
    }

    /// Ostatak je i potez: posle njega protivnik ima gomilu deljivu sa 4.
    #[test]
    fn remainder_is_the_move() {
        for n in 1..=1_000 {
            let taken = n % 4;
            assert_eq!(remainder::can_win_nim(n), taken != 0);
            if taken != 0 {
                assert!(!remainder::can_win_nim(n - taken), "{n}");
            }
        }
    }

    #[test]
    fn largest() {
        assert!(remainder::can_win_nim(i32::MAX));
        assert!(!remainder::can_win_nim(i32::MAX - 3));
        assert!(last_three::can_win_nim(1_000_003));
        assert!(!last_three::can_win_nim(1_000_000));
    }
}
