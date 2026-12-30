//! LeetCode 472: Concatenated Words.
//! https://leetcode.com/problems/concatenated-words/
//!
//! Iz spiska različitih reči vrati one koje su sastavljene od bar dve
//! druge, kraće reči sa istog spiska. Ista kraća reč sme da se ponovi.
//! Reči je do 10^4, svaka do 30 slova, a svih slova zajedno do 10^5.
//! Redosled odgovora nije važan.

pub mod set_dp;
pub mod sorted_memo;
pub mod trie;

pub type Solution = fn(Vec<String>) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("set_dp", set_dp::find_all_concatenated_words_in_a_dict),
    (
        "sorted_memo",
        sorted_memo::find_all_concatenated_words_in_a_dict,
    ),
    ("trie", trie::find_all_concatenated_words_in_a_dict),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(words: &[String], expected: &[String]) {
        let mut expected = expected.to_vec();
        expected.sort();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(words.to_vec());
            got.sort();
            assert_eq!(got, expected, "{name}: {words:?}");
        }
    }

    fn check_str(words: &[&str], expected: &[&str]) {
        let own = |list: &[&str]| -> Vec<String> { list.iter().map(|w| w.to_string()).collect() };
        check(&own(words), &own(expected));
    }

    #[test]
    fn leetcode_examples() {
        check_str(
            &[
                "cat",
                "cats",
                "catsdogcats",
                "dog",
                "dogcatsdog",
                "hippopotamuses",
                "rat",
                "ratcatdogcat",
            ],
            &["catsdogcats", "dogcatsdog", "ratcatdogcat"],
        );
        check_str(&["cat", "dog", "catdog"], &["catdog"]);
    }

    /// Reč ne sme da se sastoji samo od sebe, a sme od iste reči dvaput.
    #[test]
    fn itself_does_not_count() {
        check_str(&["a"], &[]);
        check_str(&["ab", "cd"], &[]);
        check_str(&["a", "aa"], &["aa"]);
        check_str(&["a", "b", "ab", "abc"], &["ab"]);
    }

    /// Spojena reč je deo druge spojene reči.
    #[test]
    fn built_from_joined_words() {
        check_str(
            &["abab", "ab", "a", "b", "ababab"],
            &["ab", "abab", "ababab"],
        );
    }

    /// Najduža reč na početku vodi u slepu ulicu.
    #[test]
    fn greedy_fails() {
        check_str(&["car", "ca", "rs", "cars"], &["cars"]);
        check_str(&["aaaa", "aaa", "aaaaaaa"], &["aaaaaaa"]);
    }

    /// Današnji zadatak nema praznu reč, a stariji ju je dozvoljavao.
    #[test]
    fn empty_word() {
        check_str(&[""], &[]);
        check_str(&["", "a"], &[]);
        check_str(&["", "a", "b", "ab"], &["ab"]);
    }

    /// Ista slova: sve osim najkraće reči je spojeno.
    #[test]
    fn same_letters() {
        let words: Vec<String> = (1..=30).rev().map(|k| "a".repeat(k)).collect();
        check(&words, &words[..29]);
        // Bez kratkih: spojene su samo one od bar 16 slova.
        let words: Vec<String> = (8..=15).chain([30]).map(|k| "a".repeat(k)).collect();
        check(&words, &words[8..]);
    }

    /// Najveća ograničenja: 3.300 reči od 30 slova, i 10.000 reči od 10.
    #[test]
    fn largest() {
        let mut words: Vec<String> = (1..=29).map(|k| "a".repeat(k)).collect();
        // Tri poslednja slova nisu a, i sva su različita po reči.
        let letter = |k: usize| (b'b' + (k % 25) as u8) as char;
        words.extend((0..3_300).map(|k| {
            let end: String = [letter(k / 625), letter(k / 25), letter(k)]
                .iter()
                .collect();
            "a".repeat(27) + &end
        }));
        let joined = words[1..29].to_vec();
        check(&words, &joined);

        let words: Vec<String> = (0..10_000)
            .map(|k| {
                let digits = format!("{k:010}");
                digits.bytes().map(|d| (d - b'0' + b'a') as char).collect()
            })
            .collect();
        check(&words, &[]);
    }

    /// Nezavisna provera: svi načini da se postavi bar jedan rez.
    #[test]
    fn random_against_all_cuts() {
        let mut seed = 7_u64;
        let mut below = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        for _ in 0..2_000 {
            let letters = 1 + below(3);
            let count = 1 + below(12);
            let longest = 1 + below(9);
            let mut words: Vec<String> = (0..count)
                .map(|_| {
                    let len = 1 + below(longest);
                    (0..len)
                        .map(|_| (b'a' + below(letters) as u8) as char)
                        .collect()
                })
                .collect();
            words.sort();
            words.dedup();
            let joined = |word: &&String| {
                (1..1_u32 << (word.len() - 1)).any(|cuts| {
                    let mut from = 0;
                    (1..=word.len())
                        .filter(|&to| to == word.len() || cuts >> (to - 1) & 1 == 1)
                        .all(|to| {
                            let part = &word[std::mem::replace(&mut from, to)..to];
                            words.iter().any(|w| w == part)
                        })
                })
            };
            let expected: Vec<String> = words.iter().filter(joined).cloned().collect();
            check(&words, &expected);
        }
    }
}
