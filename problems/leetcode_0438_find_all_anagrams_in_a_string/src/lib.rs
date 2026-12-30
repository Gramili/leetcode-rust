//! LeetCode 438: Find All Anagrams in a String.
//! https://leetcode.com/problems/find-all-anagrams-in-a-string/
//!
//! Dati su tekst `s` i obrazac `p`, od malih engleskih slova, dužine od 1 do
//! 30.000. Vrati početke svih delova teksta koji su anagrami obrasca. Delovi
//! smeju da se preklapaju, a redosled rezultata nije važan.

pub mod count_each;
pub mod fixed_window;
pub mod no_surplus;

pub type Solution = fn(String, String) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("count_each", count_each::find_anagrams),
    ("fixed_window", fixed_window::find_anagrams),
    ("no_surplus", no_surplus::find_anagrams),
];

#[cfg(test)]
mod tests {
    use super::*;

    const TOP: usize = 30_000;

    /// Sva rešenja vraćaju početke rastuće, pa se porede bez sređivanja.
    fn check(s: &str, p: &str, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), p.to_string());
            assert_eq!(got, expected, "{name}: {s:.40} {p:.40}");
        }
    }

    /// Po drugoj definiciji: uređena slova dela i obrasca su ista.
    fn by_sorting(s: &str, p: &str) -> Vec<i32> {
        let sorted = |part: &[u8]| {
            let mut letters = part.to_vec();
            letters.sort_unstable();
            letters
        };
        let need = sorted(p.as_bytes());
        (0..s.len())
            .filter(|&at| {
                let part = s.as_bytes().get(at..at + p.len());
                part.is_some_and(|part| sorted(part) == need)
            })
            .map(|at| at as i32)
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("cbaebabacd", "abc", &[0, 6]);
        check("abab", "ab", &[0, 1, 2]);
    }

    #[test]
    fn pattern_longer_than_text() {
        check("a", "ab", &[]);
        check("ab", "aba", &[]);
        check("a", &"a".repeat(TOP), &[]);
    }

    #[test]
    fn same_length() {
        check("a", "a", &[0]);
        check("a", "b", &[]);
        check("abc", "cab", &[0]);
        check("abc", "abb", &[]);
    }

    /// Isti skup slova nije dovoljan, važan je i broj primeraka.
    #[test]
    fn counts_matter() {
        check("aabbab", "abb", &[1, 2, 3]);
        check("abab", "abbb", &[]);
        check("aaab", "ab", &[2]);
    }

    /// Preklopljena pojavljivanja, i slovo kog u obrascu nema.
    #[test]
    fn overlaps_and_foreign_letters() {
        check("aaaaa", "aa", &[0, 1, 2, 3]);
        check("abxbaab", "ab", &[0, 3, 5]);
        check("zzz", "ab", &[]);
        check("azbza", "ab", &[]);
    }

    /// Najveće dužine: svako mesto je pogodak, i nijedno nije.
    #[test]
    fn longest() {
        let text = "a".repeat(TOP);
        let half = "a".repeat(TOP / 2);
        let all: Vec<i32> = (0..=TOP as i32 / 2).collect();
        let almost = format!("{}b", "a".repeat(TOP / 2));
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(text.clone(), half.clone()), all, "{name}");
            assert!(solve(text.clone(), almost.clone()).is_empty(), "{name}");
        }
        check(&text, &text, &[0]);
        check(&text, "a", &(0..TOP as i32).collect::<Vec<_>>());
    }

    #[test]
    fn random_against_sorting() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        let mut hits = 0;
        for _ in 0..20_000 {
            let kinds = 1 + below(5);
            let (n, m) = (1 + below(24), 1 + below(7));
            let mut text = |len: u64| -> String {
                (0..len)
                    .map(|_| char::from(b'a' + below(kinds) as u8))
                    .collect()
            };
            let (s, p) = (text(n), text(m));
            let expected = by_sorting(&s, &p);
            hits += expected.len();
            check(&s, &p, &expected);
        }
        assert!(hits > 20_000, "{hits}");
    }
}
