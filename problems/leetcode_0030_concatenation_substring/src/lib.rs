//! LeetCode 30: Substring with Concatenation of All Words.
//! https://leetcode.com/problems/substring-with-concatenation-of-all-words/
//!
//! Dati su tekst `s` i reči `words`, sve iste dužine. Vrati početke svih
//! delova teksta koji su nastali spajanjem svih reči u bilo kom redosledu.

pub mod brute_force;
pub mod fingerprint_sum;
pub mod sliding_window;
pub mod word_ids;

pub type Solver = fn(String, Vec<String>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::find_substring),
    ("fingerprint_sum", fingerprint_sum::find_substring),
    ("sliding_window", sliding_window::find_substring),
    ("word_ids", word_ids::find_substring),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled rezultata je slobodan, pa se porede sortirani.
    fn check(s: &str, words: &[&str], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let owned = words.iter().map(|w| w.to_string()).collect();
            let mut got = solve(s.to_string(), owned);
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {s:?} {words:?}");
        }
    }

    /// Po definiciji: skini bilo koju reč sa početka, pa isto za ostatak.
    fn starts_with_all(s: &str, words: &[&str]) -> bool {
        words.is_empty()
            || (0..words.len()).any(|i| {
                let mut rest = words.to_vec();
                let word = rest.remove(i);
                s.strip_prefix(word)
                    .is_some_and(|after| starts_with_all(after, &rest))
            })
    }

    #[test]
    fn leetcode_examples() {
        check("barfoothefoobarman", &["foo", "bar"], &[0, 9]);
        check(
            "wordgoodgoodgoodbestword",
            &["word", "good", "best", "word"],
            &[],
        );
        check(
            "barfoofoobarthefoobarman",
            &["bar", "foo", "the"],
            &[6, 9, 12],
        );
    }

    /// Ista reč data dvaput mora dvaput i da se pojavi.
    #[test]
    fn repeated_words() {
        check("barfoobarfoofoo", &["foo", "bar", "foo"], &[3, 6]);
        check("foobar", &["foo", "foo"], &[]);
        check("aaaaaa", &["aa", "aa"], &[0, 1, 2]);
    }

    /// Pogoci mogu da se preklapaju i da počnu na bilo kom ostatku.
    #[test]
    fn overlaps_and_offsets() {
        check("xfoobarfoo", &["foo", "bar"], &[1, 4]);
        check("xabbaab", &["ab", "ba"], &[1, 3]);
        check("abababab", &["a", "b"], &[0, 1, 2, 3, 4, 5, 6]);
    }

    /// Isti zbir slova nije isto što i iste reči.
    #[test]
    fn swapped_letters_are_different_words() {
        check("adcb", &["ab", "cd"], &[]);
        check("adcbcdab", &["ab", "cd"], &[4]);
    }

    #[test]
    fn edges() {
        check("a", &["a"], &[0]);
        check("a", &["b"], &[]);
        check("ab", &["ab", "ab"], &[]);
        check("ab", &["abc"], &[]);
    }

    /// Svako mesto je pogodak. Na gornjoj granici zadatka samo linearna
    /// rešenja, jer bi ostala bez optimizacije radila predugo.
    #[test]
    fn every_place_matches() {
        check(
            &"a".repeat(600),
            &["a"; 300],
            &(0..=300).collect::<Vec<_>>(),
        );
        for (name, solve) in &SOLUTIONS[2..] {
            let found = solve("a".repeat(10_000), vec!["a".into(); 5_000]);
            assert_eq!(found.len(), 5_001, "{name}");
        }
    }

    #[test]
    fn random_texts_match_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..20_000 {
            let letters = 1 + next(3);
            let (n, size, count) = (1 + next(16), 1 + next(3), 1 + next(4));
            let mut random = |len: u64| -> String {
                (0..len)
                    .map(|_| char::from(b'a' + next(letters) as u8))
                    .collect()
            };
            let s = random(n);
            let words: Vec<String> = (0..count).map(|_| random(size)).collect();
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            let expected: Vec<i32> = (0..s.len())
                .filter(|&at| starts_with_all(&s[at..], &words))
                .map(|at| at as i32)
                .collect();
            check(&s, &words, &expected);
        }
    }
}
