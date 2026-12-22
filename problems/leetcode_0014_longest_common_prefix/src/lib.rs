//! LeetCode 14: Longest Common Prefix.
//! https://leetcode.com/problems/longest-common-prefix/
//!
//! Dat je niz reči `strs`. Vrati najduži početak koji imaju sve reči, ili
//! prazan tekst ako zajedničkog početka nema.

pub mod binary_search;
pub mod column_scan;
pub mod min_max;
pub mod shrink_prefix;
pub mod trie;

pub type Solver = fn(Vec<String>) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("shrink_prefix", shrink_prefix::longest_common_prefix),
    ("column_scan", column_scan::longest_common_prefix),
    ("binary_search", binary_search::longest_common_prefix),
    ("trie", trie::longest_common_prefix),
    ("min_max", min_max::longest_common_prefix),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(words: &[&str], expected: &str) {
        for (name, solve) in SOLUTIONS {
            let strs = words.iter().map(|w| w.to_string()).collect();
            assert_eq!(solve(strs), expected, "{name}: {words:?}");
        }
    }

    /// Po definiciji: najduži od svih početaka prve reči koji imaju sve.
    fn by_definition<'a>(words: &[&'a str]) -> &'a str {
        (0..=words[0].len())
            .map(|len| &words[0][..len])
            .filter(|start| words.iter().all(|w| w.starts_with(start)))
            .next_back()
            .expect("prazan početak imaju sve reči")
    }

    #[test]
    fn leetcode_examples() {
        check(&["flower", "flow", "flight"], "fl");
        check(&["dog", "racecar", "car"], "");
    }

    #[test]
    fn one_word_and_empty_words() {
        check(&["abc"], "abc");
        check(&[""], "");
        check(&["", "abc"], "");
        check(&["abc", ""], "");
        check(&["abc", "abc", "abc"], "abc");
    }

    /// Najkraća reč je ceo odgovor, na kom god mestu da je.
    #[test]
    fn shortest_word_is_the_prefix() {
        check(&["ab", "abc", "abd"], "ab");
        check(&["abc", "ab", "abd"], "ab");
        check(&["abc", "abd", "ab"], "ab");
    }

    /// Posle prve razlike slova opet mogu da se poklope, ali se ne računaju.
    #[test]
    fn letters_after_the_first_difference_do_not_count() {
        check(&["axcd", "abcd"], "a");
        check(&["xbcd", "abcd"], "");
    }

    /// Razlika samo u poslednjoj reči, na gornjoj granici zadatka.
    #[test]
    fn largest_input() {
        let long = "a".repeat(200);
        let mut words = vec![long.as_str(); 199];
        check(&words, &long);
        words.push("aab");
        check(&words, "aa");
    }

    #[test]
    fn random_words_match_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..20_000 {
            let letters = 1 + next(3);
            let words: Vec<String> = (0..1 + next(5))
                .map(|_| {
                    (0..next(7))
                        .map(|_| char::from(b'a' + next(letters) as u8))
                        .collect()
                })
                .collect();
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            check(&words, by_definition(&words));
        }
    }
}
