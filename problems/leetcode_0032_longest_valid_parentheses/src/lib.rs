//! LeetCode 32: Longest Valid Parentheses.
//! https://leetcode.com/problems/longest-valid-parentheses/
//!
//! Dat je tekst od znakova `(` i `)`. Vrati dužinu najdužeg uzastopnog dela
//! u kom se sve zagrade ispravno zatvaraju. Tekst sme da bude i prazan.

pub mod brute_force;
pub mod ending_here;
pub mod index_stack;
pub mod two_scans;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::longest_valid_parentheses),
    ("ending_here", ending_here::longest_valid_parentheses),
    ("index_stack", index_stack::longest_valid_parentheses),
    ("two_scans", two_scans::longest_valid_parentheses),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("(()", 2);
        check(")()())", 4);
        check("", 0);
    }

    #[test]
    fn nothing_valid() {
        check("(", 0);
        check(")", 0);
        check("))((", 0);
    }

    #[test]
    fn neighbours_join() {
        check("()()", 4);
        check("()(())", 6);
        check("(()())", 6);
        check("()((())()", 6);
    }

    #[test]
    fn split_by_unmatched() {
        check("())()", 2);
        check("()(()", 2);
        check("()(()()", 4);
        check("(()))())(", 4);
    }

    #[test]
    fn long_inputs() {
        let n = 3_000;
        check(&("(".repeat(n) + &")".repeat(n)), 2 * n as i32);
        check(&"()".repeat(n), 2 * n as i32);
    }

    /// Svaki tekst do 12 znakova, proveren brisanjem susednih parova.
    #[test]
    fn every_short_text() {
        for len in 0..=12 {
            for bits in 0..1_u32 << len {
                let s: String = (0..len)
                    .map(|i| if bits >> i & 1 == 1 { '(' } else { ')' })
                    .collect();
                // Obrisani znakovi ostaju obeleženi, pa je odgovor najduži
                // niz obeleženih.
                let (mut open, mut paired) = (Vec::new(), vec![false; len]);
                for (i, c) in s.chars().enumerate() {
                    if c == '(' {
                        open.push(i);
                    } else if let Some(j) = open.pop() {
                        (paired[i], paired[j]) = (true, true);
                    }
                }
                let runs = paired.split(|&p| !p).map(<[bool]>::len);
                check(&s, runs.max().unwrap_or(0) as i32);
            }
        }
    }
}
