//! LeetCode 451: Sort Characters By Frequency.
//! https://leetcode.com/problems/sort-characters-by-frequency/
//!
//! Preuredi tekst tako da češći znakovi dođu pre ređih, a svi primerci
//! istog znaka stoje zajedno. Tekst ima od 1 do 5 · 10⁵ znakova: velika i
//! mala engleska slova i cifre. Veliko i malo slovo su različiti znakovi.
//!
//! Znakovi sa istim brojem smeju bilo kojim redom, pa testovi proveravaju
//! osobine odgovora, a ne sam tekst.

pub mod buckets;
pub mod sort_letters;
pub mod sort_text;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("sort_text", sort_text::frequency_sort),
    ("buckets", buckets::frequency_sort),
    ("sort_letters", sort_letters::frequency_sort),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{BTreeMap, HashSet};

    fn counts(text: &str) -> BTreeMap<char, usize> {
        let mut count = BTreeMap::new();
        for c in text.chars() {
            *count.entry(c).or_insert(0) += 1;
        }
        count
    }

    /// Tačan odgovor: isti znakovi isti broj puta, svaki u jednoj grupi, a
    /// dužine grupa ne rastu.
    fn accepted(input: &str, output: &str) -> bool {
        let letters: Vec<char> = output.chars().collect();
        let groups: Vec<&[char]> = letters.chunk_by(|a, b| a == b).collect();
        let distinct: HashSet<char> = groups.iter().map(|group| group[0]).collect();
        counts(input) == counts(output)
            && distinct.len() == groups.len()
            && groups.is_sorted_by(|a, b| a.len() >= b.len())
    }

    fn check(input: &str) {
        for (name, solve) in SOLUTIONS {
            let output = solve(input.to_string());
            let shown: String = input.chars().take(60).collect();
            assert!(accepted(input, &output), "{name}: {shown:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for input in ["tree", "cccaaa", "Aabb"] {
            check(input);
        }
    }

    /// Kad su svi brojevi različiti, odgovor je samo jedan.
    #[test]
    fn single_answer() {
        for (input, expected) in [("abbccc", "cccbba"), ("z7Zz7z", "zzz77Z")] {
            check(input);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(input.to_string()), expected, "{name}");
            }
        }
    }

    /// Provera ne sme da propusti pogrešne odgovore.
    #[test]
    fn check_rejects_wrong_answers() {
        assert!(accepted("tree", "eert") && accepted("tree", "eetr"));
        // izmešani jednaki, ređi ispred češćeg, znak izgubljen, slovo zamenjeno
        for (input, wrong) in [
            ("abab", "abab"),
            ("tree", "tree"),
            ("tree", "ee"),
            ("Aabb", "bbaa"),
        ] {
            assert!(!accepted(input, wrong), "{input} -> {wrong}");
        }
    }

    #[test]
    fn small_cases() {
        for input in ["a", "7", "aa", "ab", "aA", "abab", "loveLeetcode", "0Oo0"] {
            check(input);
        }
    }

    fn every_letter() -> Vec<char> {
        ('0'..='9').chain('A'..='Z').chain('a'..='z').collect()
    }

    /// Sva 62 znaka: svaki jednom, i svaki drugačiji broj puta.
    #[test]
    fn all_letters() {
        let all = every_letter();
        assert_eq!(all.len(), 62);
        check(&all.iter().collect::<String>());
        let mut stairs = String::new();
        for round in 0..62 {
            stairs.extend(&all[round..]);
        }
        check(&stairs);
    }

    #[test]
    fn random() {
        let all = every_letter();
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..3_000 {
            let (len, kinds, first) = (1 + below(60), 1 + below(12), below(50));
            let text: String = (0..len).map(|_| all[first + below(kinds)]).collect();
            check(&text);
        }
    }

    #[test]
    fn longest() {
        let all = every_letter();
        check(&"x".repeat(500_000));
        check(&"xY".repeat(250_000));
        check(
            &(0..500_000)
                .map(|i| all[i * i % 97 % 62])
                .collect::<String>(),
        );
    }
}
