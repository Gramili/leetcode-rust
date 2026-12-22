//! LeetCode 247: Strobogrammatic Number II.
//! https://leetcode.com/problems/strobogrammatic-number-ii/
//!
//! Vrati sve brojeve sa tačno n cifara koji se vide isto i kad se list
//! okrene naopačke, u bilo kom redosledu. n je od 1 do 14.

pub mod backtracking;
pub mod brute_force;
pub mod layers;

pub type Solution = fn(i32) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::find_strobogrammatic),
    ("layers", layers::find_strobogrammatic),
    ("backtracking", backtracking::find_strobogrammatic),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn sorted(mut words: Vec<String>) -> Vec<String> {
        words.sort_unstable();
        words
    }

    /// Provera iz zadatka 246, na tekstu.
    fn is_strobogrammatic(word: &str) -> bool {
        let turned: Option<String> = word
            .chars()
            .rev()
            .map(|c| match c {
                '0' | '1' | '8' => Some(c),
                '6' => Some('9'),
                '9' => Some('6'),
                _ => None,
            })
            .collect();
        turned.as_deref() == Some(word)
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(1)), ["0", "1", "8"], "{name}");
            assert_eq!(sorted(solve(2)), ["11", "69", "88", "96"], "{name}");
        }
    }

    /// Nula stoji u sredini, ali nikad na početku.
    #[test]
    fn three_digits() {
        let all = [
            "101", "111", "181", "609", "619", "689", "808", "818", "888", "906", "916", "986",
        ];
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(3)), all, "{name}");
        }
    }

    #[test]
    fn against_brute_force() {
        for n in 1..=6 {
            let expected = sorted(brute_force::find_strobogrammatic(n));
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve(n)), expected, "{name}: {n}");
            }
        }
    }

    /// Do najvećeg n: dužina, provera svakog, bez ponavljanja, tačan broj.
    #[test]
    fn up_to_limit() {
        for n in 1..=14_usize {
            let pairs = 5_usize.pow(n as u32 / 2);
            let count = match n {
                1 => 3,
                _ => pairs / 5 * 4 * if n % 2 == 1 { 3 } else { 1 },
            };
            for (name, solve) in [
                ("layers", layers::find_strobogrammatic as Solution),
                ("backtracking", backtracking::find_strobogrammatic),
            ] {
                let words = solve(n as i32);
                assert_eq!(words.len(), count, "{name}: {n}");
                assert!(words.iter().all(|w| w.len() == n && is_strobogrammatic(w)));
                assert!(n == 1 || words.iter().all(|w| !w.starts_with('0')));
                // strogo rastu, dakle uređeni su i različiti
                assert!(words.is_sorted_by(|a, b| a < b), "{name}: {n}");
            }
        }
    }

    /// Niz se zauzima jednom, tačno koliko treba.
    #[test]
    fn exact_capacity() {
        for n in 1..=14 {
            let words = backtracking::find_strobogrammatic(n);
            assert_eq!(words.len(), words.capacity(), "{n}");
        }
    }
}
