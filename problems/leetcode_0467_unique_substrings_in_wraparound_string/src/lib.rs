//! LeetCode 467: Unique Substrings in Wraparound String.
//! https://leetcode.com/problems/unique-substrings-in-wraparound-string/
//!
//! Beskonačan tekst je azbuka od a do z ponavljana u krug. Vrati koliko
//! različitih nepraznih neprekidnih delova reči `s` postoji i u njemu. Reč
//! ima od 1 do 10^5 malih engleskih slova.

pub mod all_substrings;
pub mod longest_by_end;
pub mod runs_by_start;

pub type Solution = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    (
        "all_substrings",
        all_substrings::find_substring_in_wrapround_string,
    ),
    (
        "longest_by_end",
        longest_by_end::find_substring_in_wrapround_string,
    ),
    (
        "runs_by_start",
        runs_by_start::find_substring_in_wrapround_string,
    ),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.into()), expected, "{name}: {s}");
        }
    }

    /// Nezavisan uzor: svaki deo reči se traži u dovoljno dugoj azbuci.
    fn by_definition(s: &str) -> i32 {
        let alphabet: String = ('a'..='z').cycle().take(26 + s.len()).collect();
        let parts: BTreeSet<&str> = (0..s.len())
            .flat_map(|i| (i + 1..=s.len()).map(move |j| &s[i..j]))
            .collect();
        parts.into_iter().filter(|p| alphabet.contains(p)).count() as i32
    }

    /// n slova azbuke u krug, od slova sa rednim brojem `from`.
    fn run(from: usize, n: usize) -> String {
        ('a'..='z').cycle().skip(from).take(n).collect()
    }

    #[test]
    fn leetcode_examples() {
        check("a", 1);
        check("cac", 2);
        check("zab", 6);
    }

    #[test]
    fn borders() {
        check("z", 1);
        check("za", 3);
        check("az", 2); // unazad ne važi
        check("aaaa", 1);
        check("zyx", 3);
        check("abcabc", 6); // ista deonica dvaput
        check("abcdbcd", 10); // druga je cela u prvoj
        check("bcdabc", 9); // deonice se preklapaju: b i c su u obe
        check("xyzab", 15);
        check(&run(0, 26), 351);
        check(&run(0, 27), 377);
        check(&run(25, 60), 60 * 26 - 325);
    }

    #[test]
    fn largest_inputs() {
        // jedna deonica: poslednjih 26 mesta daje n, n - 1, ... n - 25
        let one = run(7, 100_000);
        let backwards: String = one.chars().rev().collect();
        for (name, solve) in SOLUTIONS {
            if name != "all_substrings" {
                assert_eq!(solve(one.clone()), 2_599_675, "{name}");
            }
            assert_eq!(solve(backwards.clone()), 26, "{name}");
        }
    }

    /// Sve reči do šest slova nad y, z, a, b: prelaz preko kraja azbuke.
    #[test]
    fn every_small_word() {
        for n in 1..=6 {
            for code in 0..4_usize.pow(n) {
                let s: String = (0..n)
                    .map(|i| ['y', 'z', 'a', 'b'][code / 4_usize.pow(i) % 4])
                    .collect();
                check(&s, by_definition(&s));
            }
        }
    }

    #[test]
    fn random_words() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for round in 0..600 {
            let (n, longest) = (1 + below(90), [2, 8, 60][round % 3]);
            let mut s = String::new();
            while s.len() < n {
                s += &run(below(26), 1 + below(longest));
            }
            s.truncate(n);
            check(&s, by_definition(&s));
        }
    }
}
