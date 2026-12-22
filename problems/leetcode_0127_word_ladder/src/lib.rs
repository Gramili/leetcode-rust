//! LeetCode 127: Word Ladder. https://leetcode.com/problems/word-ladder/
//!
//! Date su reči `begin_word` i `end_word` i rečnik `word_list`. U jednom
//! koraku se menja tačno jedno slovo, a svaka nova reč mora da bude u
//! rečniku. Vrati broj reči u najkraćem nizu od početne do ciljne, ili 0
//! ako takav niz ne postoji.

pub mod bidirectional;
pub mod letter_swap;
pub mod pairwise_scan;
pub mod wildcard_buckets;

pub type Solver = fn(String, String, Vec<String>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("pairwise_scan", pairwise_scan::ladder_length),
    ("letter_swap", letter_swap::ladder_length),
    ("wildcard_buckets", wildcard_buckets::ladder_length),
    ("bidirectional", bidirectional::ladder_length),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashSet, VecDeque};

    fn strings(words: &[&str]) -> Vec<String> {
        words.iter().map(|w| w.to_string()).collect()
    }

    fn check(begin: &str, end: &str, words: &[&str], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(begin.into(), end.into(), strings(words));
            assert_eq!(got, expected, "{name}: {begin} -> {end}, {words:?}");
        }
    }

    /// Nezavisna provera: graf se pravi poređenjem svih parova, pa se
    /// udaljenost čita iz obične pretrage u širinu nad indeksima.
    fn reference(begin: &str, end: &str, words: &[String]) -> i32 {
        let mut all: Vec<&str> = vec![begin];
        all.extend(words.iter().map(|w| w.as_str()).filter(|&w| w != begin));
        let Some(goal) = all.iter().position(|&w| w == end) else {
            return 0;
        };
        if goal == 0 {
            return 0;
        }
        let near = |a: &str, b: &str| a.bytes().zip(b.bytes()).filter(|(x, y)| x != y).count() == 1;
        let mut dist = vec![0; all.len()];
        dist[0] = 1;
        let mut queue = VecDeque::from([0]);
        while let Some(u) = queue.pop_front() {
            for v in 0..all.len() {
                if dist[v] == 0 && near(all[u], all[v]) {
                    dist[v] = dist[u] + 1;
                    queue.push_back(v);
                }
            }
        }
        dist[goal]
    }

    struct Rng(u64);
    impl Rng {
        fn next(&mut self) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            self.0
        }
        fn below(&mut self, n: usize) -> usize {
            (self.next() % n as u64) as usize
        }
    }

    fn random_word(rng: &mut Rng, len: usize, letters: u8) -> String {
        (0..len)
            .map(|_| (b'a' + rng.below(letters as usize) as u8) as char)
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        let list = ["hot", "dot", "dog", "lot", "log", "cog"];
        check("hit", "cog", &list, 5);
        check("hit", "cog", &list[..5], 0);
    }

    #[test]
    fn end_missing_or_begin_in_list() {
        check("hot", "dog", &["hot", "dog"], 0); // dva slova razlike
        check("hot", "dog", &["hot", "dot", "dog"], 3);
        check("a", "c", &["a", "b", "c"], 2);
        check("a", "b", &["c"], 0);
        check("ab", "cd", &["ad", "cd"], 3);
    }

    #[test]
    fn single_step_and_long_chain() {
        check("abc", "abd", &["abd"], 2);
        // Lanac aaaa -> baaa -> bbaa -> bbba -> bbbb, i lažni prečaci.
        check(
            "aaaa",
            "bbbb",
            &["baaa", "bbaa", "bbba", "bbbb", "abab", "cccc"],
            5,
        );
    }

    #[test]
    fn largest_input_long_words() {
        // 5.000 reči od po 10 slova; lanac od 11 reči kroz šumu.
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        let begin = "aaaaaaaaaa".to_string();
        let mut chain = vec![];
        let mut w = begin.clone().into_bytes();
        for i in 0..10 {
            w[i] = b'z';
            chain.push(String::from_utf8(w.clone()).unwrap());
        }
        let end = chain.last().unwrap().clone();
        let mut set: HashSet<String> = chain.iter().cloned().collect();
        while set.len() < 5_000 {
            set.insert(random_word(&mut rng, 10, 26));
        }
        let words: Vec<String> = set.into_iter().collect();
        let refs: Vec<&str> = words.iter().map(|w| w.as_str()).collect();
        check(&begin, &end, &refs, 11);
    }

    #[test]
    fn largest_input_dense() {
        // Gust graf: 5.000 reči od 5 slova iz azbuke od 6 slova.
        let mut rng = Rng(42);
        let mut set = HashSet::new();
        while set.len() < 5_000 {
            set.insert(random_word(&mut rng, 5, 6));
        }
        let words: Vec<String> = set.into_iter().collect();
        for k in 0..5 {
            let begin = random_word(&mut rng, 5, 6);
            let end = words[k * 997].clone();
            if begin == end {
                continue;
            }
            let refs: Vec<&str> = words.iter().map(|w| w.as_str()).collect();
            check(&begin, &end, &refs, reference(&begin, &end, &words));
        }
    }

    /// Mali slučajni rečnici, gde često nema puta ili ih ima više.
    #[test]
    fn random_against_reference() {
        let mut rng = Rng(7);
        for round in 0..3_000 {
            let len = 1 + rng.below(4);
            let letters = 2 + rng.below(4) as u8;
            let n = 1 + rng.below(14);
            let mut set = HashSet::new();
            for _ in 0..n {
                set.insert(random_word(&mut rng, len, letters));
            }
            let mut words: Vec<String> = set.into_iter().collect();
            words.sort();
            let begin = random_word(&mut rng, len, letters);
            let end = if round % 5 == 0 {
                random_word(&mut rng, len, letters)
            } else {
                words[rng.below(words.len())].clone()
            };
            if begin == end {
                continue;
            }
            let expected = reference(&begin, &end, &words);
            let refs: Vec<&str> = words.iter().map(|w| w.as_str()).collect();
            check(&begin, &end, &refs, expected);
        }
    }
}
