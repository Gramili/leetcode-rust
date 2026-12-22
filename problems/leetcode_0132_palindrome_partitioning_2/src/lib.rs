//! LeetCode 132: Palindrome Partitioning II.
//! https://leetcode.com/problems/palindrome-partitioning-ii/
//!
//! Podeli tekst na uzastopne delove tako da je svaki deo palindrom, sa što
//! manje rezova. Vrati najmanji broj rezova.

pub mod bfs;
pub mod expand_center;
pub mod recursion;
pub mod table_dp;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("recursion", recursion::min_cut),
    ("table_dp", table_dp::min_cut),
    ("bfs", bfs::min_cut),
    ("expand_center", expand_center::min_cut),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    /// Nezavisno: najmanji broj delova preko svih podela, sa proverom
    /// palindroma poređenjem sa obrnutim tekstom.
    fn slow(s: &str) -> i32 {
        let b = s.as_bytes();
        let n = b.len();
        let mut parts = vec![usize::MAX; n + 1];
        parts[0] = 0;
        for j in 1..=n {
            for i in 0..j {
                let part: Vec<u8> = b[i..j].to_vec();
                let back: Vec<u8> = part.iter().rev().copied().collect();
                if part == back && parts[i] != usize::MAX {
                    parts[j] = parts[j].min(parts[i] + 1);
                }
            }
        }
        parts[n] as i32 - 1
    }

    #[test]
    fn leetcode_examples() {
        check("aab", 1);
        check("a", 0);
        check("ab", 1);
    }

    #[test]
    fn whole_text_is_palindrome() {
        check("aba", 0);
        check("abba", 0);
        check("racecar", 0);
    }

    #[test]
    fn longest_first_is_not_best() {
        // Najduži palindrom sa početka je "aba", pa ostaje "bab" ... ali
        // "a" + "babbab" daje jedan rez.
        check("ababbab", 1);
        check("abcba", 0);
        check("aabcb", 1);
    }

    #[test]
    fn no_palindromes_longer_than_one() {
        check("abcde", 4);
    }

    #[test]
    fn largest_input() {
        for (name, solve) in SOLUTIONS {
            if name == "recursion" {
                continue;
            }
            assert_eq!(solve("a".repeat(2000)), 0, "{name}");
            assert_eq!(solve("ab".repeat(1000)), 1, "{name}");
            let s: String = (0..2000).map(|i| (b'a' + (i % 26) as u8) as char).collect();
            assert_eq!(solve(s), 1999, "{name}");
        }
    }

    #[test]
    fn random_inputs_agree() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for _ in 0..400 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + (state % 14) as usize;
            let letters = 1 + (state >> 8) % 3;
            let s: String = (0..n)
                .map(|k| (b'a' + ((state >> (12 + 3 * k)) % letters) as u8) as char)
                .collect();
            check(&s, slow(&s));
        }
    }

    #[test]
    fn longer_random_inputs_agree() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..30 {
            let s: String = (0..300)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    (b'a' + (state % 2) as u8) as char
                })
                .collect();
            let want = slow(&s);
            for (name, solve) in SOLUTIONS {
                if name != "recursion" {
                    assert_eq!(solve(s.clone()), want, "{name}");
                }
            }
        }
    }
}
