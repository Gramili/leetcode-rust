//! LeetCode 49: Group Anagrams.
//! https://leetcode.com/problems/group-anagrams/
//!
//! Spoji u grupe reči koje imaju ista slova. Ni redosled grupa ni redosled
//! reči u grupi nije propisan.

pub mod count_key;
pub mod pairwise;
pub mod sort_list;
pub mod sorted_key;

pub type Solver = fn(Vec<String>) -> Vec<Vec<String>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("pairwise", pairwise::group_anagrams),
    ("sort_list", sort_list::group_anagrams),
    ("sorted_key", sorted_key::group_anagrams),
    ("count_key", count_key::group_anagrams),
];

#[cfg(test)]
mod tests {
    use super::*;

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

    #[test]
    fn leetcode_examples() {
        check(
            &["eat", "tea", "tan", "ate", "nat", "bat"],
            &[&["ate", "eat", "tea"], &["bat"], &["nat", "tan"]],
        );
        check(&[""], &[&[""]]);
        check(&["a"], &[&["a"]]);
    }

    #[test]
    fn same_word_twice() {
        check(&["ab", "ab", "ba"], &[&["ab", "ab", "ba"]]);
        check(&["", "a", ""], &[&["", ""], &["a"]]);
    }

    /// Ista slova, ali ne isti broj puta, nisu anagrami.
    #[test]
    fn counts_matter() {
        check(&["aab", "abb", "ab"], &[&["aab"], &["ab"], &["abb"]]);
        check(&["ac", "bb"], &[&["ac"], &["bb"]]); // isti zbir slova
    }

    /// Najduža dozvoljena reč: 100 istih slova.
    #[test]
    fn longest_word() {
        let (a, z) = ("a".repeat(100), "z".repeat(100));
        check(&[&z, &a, &z], &[&[&a], &[&z, &z]]);
    }

    /// Poređenje sa grupisanjem kroz uređenu mapu po sređenim slovima.
    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..500 {
            let words: Vec<String> = (0..next(30))
                .map(|_| {
                    (0..next(5))
                        .map(|_| char::from(b'a' + next(3) as u8))
                        .collect()
                })
                .collect();
            let mut by_letters = std::collections::BTreeMap::new();
            for word in &words {
                let mut letters: Vec<char> = word.chars().collect();
                letters.sort_unstable();
                let group: &mut Vec<String> = by_letters.entry(letters).or_default();
                group.push(word.clone());
            }
            let expected = normal(by_letters.into_values().collect());
            for (name, solve) in SOLUTIONS {
                assert_eq!(normal(solve(words.clone())), expected, "{name}: {words:?}");
            }
        }
    }
}
