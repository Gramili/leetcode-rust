//! LeetCode 131: Palindrome Partitioning.
//! https://leetcode.com/problems/palindrome-partitioning/
//!
//! Podeli tekst na uzastopne delove tako da je svaki deo palindrom, i vrati
//! sve takve podele, bilo kojim redom.

pub mod backtracking;
pub mod cut_masks;
pub mod palindrome_table;
pub mod suffix_memo;

pub type Solver = fn(String) -> Vec<Vec<String>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("cut_masks", cut_masks::partition),
    ("backtracking", backtracking::partition),
    ("palindrome_table", palindrome_table::partition),
    ("suffix_memo", suffix_memo::partition),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled podela je slobodan, pa se pre poređenja uređuju.
    fn sorted(mut parts: Vec<Vec<String>>) -> Vec<Vec<String>> {
        parts.sort();
        parts
    }

    fn check(s: &str, expected: &[&[&str]]) {
        let want: Vec<Vec<String>> = expected
            .iter()
            .map(|p| p.iter().map(|t| t.to_string()).collect())
            .collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                sorted(solve(s.to_string())),
                sorted(want.clone()),
                "{name}: {s}"
            );
        }
    }

    /// Nezavisan broj podela: ways[i] je broj podela sufiksa od i.
    fn count(s: &str) -> usize {
        let b = s.as_bytes();
        let n = b.len();
        let is_pal = |i: usize, j: usize| (0..(j - i) / 2).all(|k| b[i + k] == b[j - 1 - k]);
        let mut ways = vec![0; n + 1];
        ways[n] = 1;
        for i in (0..n).rev() {
            ways[i] = (i + 1..=n).filter(|&j| is_pal(i, j)).map(|j| ways[j]).sum();
        }
        ways[0]
    }

    #[test]
    fn leetcode_examples() {
        check("aab", &[&["a", "a", "b"], &["aa", "b"]]);
        check("a", &[&["a"]]);
    }

    #[test]
    fn whole_text_is_palindrome() {
        check("aba", &[&["a", "b", "a"], &["aba"]]);
        check(
            "abba",
            &[&["a", "b", "b", "a"], &["a", "bb", "a"], &["abba"]],
        );
    }

    #[test]
    fn no_longer_palindromes() {
        check("abc", &[&["a", "b", "c"]]);
    }

    #[test]
    fn every_part_is_palindrome_and_joins_back() {
        let s = "aabbaacbc";
        for (name, solve) in SOLUTIONS {
            let parts = solve(s.to_string());
            assert_eq!(parts.len(), count(s), "{name}");
            for p in &parts {
                assert_eq!(p.concat(), s, "{name}");
                assert!(p.iter().all(|t| t.chars().eq(t.chars().rev())), "{name}");
            }
        }
    }

    #[test]
    fn largest_input() {
        // 16 istih slova: svaki od 15 rezova je slobodan, pa podela ima 2^15.
        let s = "a".repeat(16);
        let want = sorted(SOLUTIONS[0].1(s.clone()));
        assert_eq!(want.len(), 1 << 15);
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(s.clone())), want, "{name}");
        }
    }

    #[test]
    fn random_inputs_agree() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..300 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + (state % 12) as usize;
            let letters = 1 + (state >> 8) % 3;
            let s: String = (0..n)
                .map(|k| (b'a' + ((state >> (16 + 2 * k)) % letters) as u8) as char)
                .collect();
            let want = sorted(SOLUTIONS[0].1(s.clone()));
            assert_eq!(want.len(), count(&s), "{s}");
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve(s.clone())), want, "{name}: {s}");
            }
        }
    }
}
