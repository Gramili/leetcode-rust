//! LeetCode 336: Palindrome Pairs.
//! https://leetcode.com/problems/palindrome-pairs/
//!
//! Date su različite reči. Vrati sve parove (i, j), i ≠ j, za koje je
//! spoj `words[i] + words[j]` palindrom. Reči ima od 1 do 5000, svaka ima
//! od 0 do 300 malih slova, a traži se vreme srazmerno zbiru dužina.

pub mod brute_force;
pub mod rolling_hash;
pub mod trie;
pub mod word_map;

pub type Solver = fn(Vec<String>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::palindrome_pairs),
    ("word_map", word_map::palindrome_pairs),
    ("rolling_hash", rolling_hash::palindrome_pairs),
    ("trie", trie::palindrome_pairs),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn owned(words: &[&str]) -> Vec<String> {
        words.iter().map(|w| w.to_string()).collect()
    }

    fn sorted(mut pairs: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        pairs.sort_unstable();
        pairs
    }

    fn check(words: &[&str], expected: &[[i32; 2]]) {
        let expected = sorted(expected.iter().map(|p| p.to_vec()).collect());
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(owned(words))), expected, "{name}: {words:?}");
        }
    }

    /// Po definiciji: spoji, obrni, uporedi.
    fn by_definition(words: &[String]) -> Vec<Vec<i32>> {
        let mut pairs = Vec::new();
        for (i, a) in words.iter().enumerate() {
            for (j, b) in words.iter().enumerate() {
                let joined = format!("{a}{b}");
                if i != j && joined.chars().rev().eq(joined.chars()) {
                    pairs.push(vec![i as i32, j as i32]);
                }
            }
        }
        pairs
    }

    #[test]
    fn leetcode_examples() {
        check(
            &["abcd", "dcba", "lls", "s", "sssll"],
            &[[0, 1], [1, 0], [3, 2], [2, 4]],
        );
        check(&["bat", "tab", "cat"], &[[0, 1], [1, 0]]);
        check(&["a", ""], &[[0, 1], [1, 0]]);
    }

    #[test]
    fn no_partner() {
        check(&["a"], &[]);
        check(&[""], &[]);
        check(&["abc", "def"], &[]);
        // palindrom ne sme uz samog sebe
        check(&["aba", "xyx"], &[]);
    }

    /// Prazna reč ide uz svaki palindrom, sa obe strane.
    #[test]
    fn empty_word() {
        check(
            &["", "aba", "ab", "c"],
            &[[0, 1], [1, 0], [0, 3], [3, 0], [2, 1]],
        );
    }

    /// Ista kraća reč je partner na više načina.
    #[test]
    fn several_cuts_of_one_word() {
        check(
            &["a", "aa", "aaa"],
            &[[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]],
        );
        check(&["ab", "a", "ba"], &[[0, 1], [1, 2], [0, 2], [2, 0]]);
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }
    }

    fn random_words(random: &mut Random, n: usize, longest: u64, letters: u64) -> Vec<String> {
        let mut words = BTreeSet::new();
        for _ in 0..n {
            let len = random.below(longest + 1);
            words.insert(
                (0..len)
                    .map(|_| char::from(b'a' + random.below(letters) as u8))
                    .collect::<String>(),
            );
        }
        // da red ne bude abecedni
        let mut words: Vec<_> = words.into_iter().collect();
        for i in (1..words.len()).rev() {
            words.swap(i, random.below(i as u64 + 1) as usize);
        }
        words
    }

    #[test]
    fn random_against_definition() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let mut found = 0;
        for round in 0..1_500 {
            let words = random_words(
                &mut random,
                1 + round % 25,
                1 + round as u64 % 7,
                1 + round as u64 % 3,
            );
            let expected = sorted(by_definition(&words));
            found += expected.len();
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve(words.clone())), expected, "{name}: {words:?}");
            }
        }
        assert!(found > 10_000);
    }

    /// Najveća ograničenja. Gruba sila je tu prespora za testove.
    fn same_everywhere(words: Vec<String>) -> usize {
        let expected = sorted(trie::palindrome_pairs(words.clone()));
        for (name, solve) in &SOLUTIONS[1..3] {
            assert!(sorted(solve(words.clone())) == expected, "{name}");
        }
        for pair in expected.iter().step_by(97) {
            let joined = format!("{}{}", words[pair[0] as usize], words[pair[1] as usize]);
            assert!(joined.bytes().rev().eq(joined.bytes()));
        }
        expected.len()
    }

    #[test]
    fn largest_inputs() {
        // 1500 reči od po 300 slova, sve skoro iste
        let almost = (0..1_500)
            .map(|k| {
                let mut word = vec![b'a'; 300];
                word[k % 300] = b'b' + (k / 300) as u8;
                String::from_utf8(word).unwrap()
            })
            .collect();
        assert_eq!(same_everywhere(almost), 1_500);
        // jedno slovo, dužine 0 do 300: svaki par je dobar
        let one: Vec<String> = (0..=300).map(|k| "a".repeat(k)).collect();
        assert_eq!(same_everywhere(one), 301 * 300);
        // 5000 kratkih reči
        let mut random = Random(77);
        let short = random_words(&mut random, 20_000, 7, 4);
        assert!(short.len() >= 5_000);
        assert!(same_everywhere(short[..5_000].to_vec()) > 5_000);
    }
}
