//! LeetCode 249: Group Shifted Strings.
//! https://leetcode.com/problems/group-shifted-strings/
//!
//! Spoji u grupe reči koje se jedna iz druge dobijaju kad se sva slova pomere
//! za isti broj mesta u azbuci, ukrug. Redosled u rezultatu nije propisan.

pub mod distance_key;
pub mod pairwise;
pub mod sort_steps;

pub type Solver = fn(Vec<String>) -> Vec<Vec<String>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("pairwise", pairwise::group_strings),
    ("sort_steps", sort_steps::group_strings),
    ("distance_key", distance_key::group_strings),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeMap;

    /// Ni redosled grupa ni redosled reči u njima nije propisan.
    fn normal(mut groups: Vec<Vec<String>>) -> Vec<Vec<String>> {
        for group in &mut groups {
            group.sort_unstable();
        }
        groups.sort_unstable();
        groups
    }

    fn check(words: &[&str], expected: &[&[&str]]) {
        for (name, solve) in SOLUTIONS {
            let got = normal(solve(words.iter().map(|w| w.to_string()).collect()));
            assert_eq!(got, expected, "{name}: {words:?}");
        }
    }

    /// Reč pomerena za `by` mesta, jedno po jedno slovo, bez računanja sa 26.
    fn shifted(word: &str, by: usize) -> String {
        let next = |c| {
            if c == 'z' {
                'a'
            } else {
                char::from(c as u8 + 1)
            }
        };
        (0..by).fold(word.to_string(), |w, _| w.chars().map(next).collect())
    }

    /// Uzor: od svih 26 pomeraja reči uzmi prvi po abecedi.
    fn expected(words: &[String]) -> Vec<Vec<String>> {
        let mut groups: BTreeMap<String, Vec<String>> = BTreeMap::new();
        for word in words {
            let least = (0..26).map(|by| shifted(word, by)).min().unwrap();
            groups.entry(least).or_default().push(word.clone());
        }
        normal(groups.into_values().collect())
    }

    #[test]
    fn leetcode_examples() {
        check(
            &["abc", "bcd", "acef", "xyz", "az", "ba", "a", "z"],
            &[
                &["a", "z"],
                &["abc", "bcd", "xyz"],
                &["acef"],
                &["az", "ba"],
            ],
        );
        check(&["a"], &[&["a"]]);
    }

    /// Preko z se nastavlja od a, u oba smera.
    #[test]
    fn wraps_around() {
        check(&["az", "ba", "ab"], &[&["ab"], &["az", "ba"]]);
        check(&["yzab", "abcd", "zabc"], &[&["abcd", "yzab", "zabc"]]);
        check(&["zz", "aa", "za"], &[&["aa", "zz"], &["za"]]);
    }

    #[test]
    fn length_and_repeats() {
        check(&["a", "ab", "abc"], &[&["a"], &["ab"], &["abc"]]);
        check(&["ab", "ab", "cd"], &[&["ab", "ab", "cd"]]);
        // zadatak ne daje praznu reč, ali ni ona ne sme da obori program
        check(&["", "a", ""], &[&["", ""], &["a"]]);
        check(&[], &[]);
    }

    /// Najveći ulaz: 200 reči od 50 slova.
    #[test]
    fn largest_allowed() {
        // sve u istoj grupi
        let base = "thequickbrownfoxjumpsoverthelazydogandrunsawayfast";
        assert_eq!(base.len(), 50);
        let words: Vec<String> = (0..200).map(|i| shifted(base, i % 26)).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(normal(solve(words.clone())), expected(&words), "{name}");
        }
        // 200 grupa koje se razlikuju tek u poslednja dva slova
        let letter = |i: usize| char::from(b'a' + i as u8);
        let words: Vec<String> = (0..200)
            .map(|i| format!("{}{}{}", &base[..48], letter(i / 26), letter(i % 26)))
            .collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(words.clone()).len(), 200, "{name}");
        }
    }

    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..1_000 {
            // malo različitih koraka i slučajan početak, pa grupa ima mnogo
            let words: Vec<String> = (0..next(25))
                .map(|_| {
                    let mut at = next(26);
                    (0..1 + next(4))
                        .map(|_| {
                            at = (at + [0, 1, 25][next(3) as usize]) % 26;
                            char::from(b'a' + at as u8)
                        })
                        .collect()
                })
                .collect();
            for (name, solve) in SOLUTIONS {
                assert_eq!(
                    normal(solve(words.clone())),
                    expected(&words),
                    "{name}: {words:?}"
                );
            }
        }
    }
}
