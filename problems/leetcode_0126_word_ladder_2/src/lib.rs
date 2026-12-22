//! LeetCode 126: Word Ladder II. https://leetcode.com/problems/word-ladder-ii/
//!
//! Date su reči `begin_word` i `end_word` i rečnik `word_list`. U jednom
//! koraku se menja tačno jedno slovo, a svaka nova reč mora da bude u
//! rečniku. Vrati sve najkraće nizove od početne do ciljne reči, bilo kojim
//! redom; ako niza nema, vrati prazan spisak.

pub mod bidirectional;
pub mod iterative_deepening;
pub mod parent_lists;
pub mod path_queue;

pub type Solver = fn(String, String, Vec<String>) -> Vec<Vec<String>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("iterative_deepening", iterative_deepening::find_ladders),
    ("path_queue", path_queue::find_ladders),
    ("parent_lists", parent_lists::find_ladders),
    ("bidirectional", bidirectional::find_ladders),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashSet, VecDeque};

    fn strings(words: &[&str]) -> Vec<String> {
        words.iter().map(|w| w.to_string()).collect()
    }

    fn sorted(mut v: Vec<Vec<String>>) -> Vec<Vec<String>> {
        v.sort();
        v
    }

    /// `slow`: da li se pušta i pretraga sa granicom koja raste.
    fn check_with(begin: &str, end: &str, words: &[String], expected: &[Vec<String>], slow: bool) {
        for (name, solve) in SOLUTIONS {
            if name == "iterative_deepening" && !slow {
                continue;
            }
            let got = sorted(solve(begin.into(), end.into(), words.to_vec()));
            assert_eq!(got, expected, "{name}: {begin} -> {end}, {words:?}");
        }
    }

    fn check(begin: &str, end: &str, words: &[&str], expected: &[&[&str]]) {
        let expected: Vec<Vec<String>> = sorted(expected.iter().map(|p| strings(p)).collect());
        check_with(begin, end, &strings(words), &expected, true);
    }

    /// Nezavisna provera: udaljenosti od početka iz pretrage u širinu nad
    /// grafom svih parova, pa svi putevi kroz koje udaljenost raste za 1.
    fn reference(begin: &str, end: &str, words: &[String]) -> Vec<Vec<String>> {
        let mut all: Vec<&str> = vec![begin];
        all.extend(words.iter().map(|w| w.as_str()).filter(|&w| w != begin));
        let Some(goal) = all.iter().position(|&w| w == end) else {
            return vec![];
        };
        let near = |a: &str, b: &str| a.bytes().zip(b.bytes()).filter(|(x, y)| x != y).count() == 1;
        let mut dist = vec![usize::MAX; all.len()];
        dist[0] = 0;
        let mut queue = VecDeque::from([0]);
        while let Some(u) = queue.pop_front() {
            for v in 0..all.len() {
                if dist[v] == usize::MAX && near(all[u], all[v]) {
                    dist[v] = dist[u] + 1;
                    queue.push_back(v);
                }
            }
        }
        if dist[goal] == usize::MAX {
            return vec![];
        }
        let mut out = vec![];
        let mut stack = vec![vec![goal]];
        while let Some(path) = stack.pop() {
            let v = *path.last().unwrap();
            if v == 0 {
                out.push(path.iter().rev().map(|&i| all[i].to_string()).collect());
                continue;
            }
            for u in 0..all.len() {
                if dist[u] != usize::MAX && dist[u] + 1 == dist[v] && near(all[u], all[v]) {
                    let mut p = path.clone();
                    p.push(u);
                    stack.push(p);
                }
            }
        }
        sorted(out)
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

    fn random_word(rng: &mut Rng, len: usize, letters: usize) -> String {
        (0..len)
            .map(|_| (b'a' + rng.below(letters) as u8) as char)
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        let list = ["hot", "dot", "dog", "lot", "log", "cog"];
        check(
            "hit",
            "cog",
            &list,
            &[
                &["hit", "hot", "dot", "dog", "cog"],
                &["hit", "hot", "lot", "log", "cog"],
            ],
        );
        check("hit", "cog", &list[..5], &[]);
    }

    #[test]
    fn small_cases() {
        check("a", "c", &["a", "b", "c"], &[&["a", "c"]]);
        check("hot", "dog", &["hot", "dog"], &[]);
        check(
            "hot",
            "dog",
            &["hot", "dog", "dot"],
            &[&["hot", "dot", "dog"]],
        );
        check(
            "ab",
            "cd",
            &["ad", "cb", "cd"],
            &[&["ab", "ad", "cd"], &["ab", "cb", "cd"]],
        );
        // Dva puta se spajaju u istoj reči pre cilja.
        check(
            "aaa",
            "ccc",
            &["baa", "aba", "bba", "bbc", "bcc", "ccc", "zzz"],
            &[
                &["aaa", "baa", "bba", "bbc", "bcc", "ccc"],
                &["aaa", "aba", "bba", "bbc", "bcc", "ccc"],
            ],
        );
    }

    #[test]
    fn all_orders_of_changes() {
        // Svih 2⁴ međureči postoji, pa je najkraćih nizova 4! = 24.
        let mut words = vec![];
        for mask in 1..16u32 {
            words.push(
                (0..4)
                    .map(|i| if mask >> i & 1 == 1 { 'b' } else { 'a' })
                    .collect::<String>(),
            );
        }
        let expected = reference("aaaa", "bbbb", &words);
        assert_eq!(expected.len(), 24);
        check_with("aaaa", "bbbb", &words, &expected, true);
    }

    #[test]
    fn largest_input() {
        // 500 reči od 5 slova iz azbuke od 5 slova; slučajni krajevi.
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        let mut set = HashSet::new();
        while set.len() < 500 {
            set.insert(random_word(&mut rng, 5, 5));
        }
        let mut words: Vec<String> = set.into_iter().collect();
        words.sort();
        for _ in 0..10 {
            let begin = random_word(&mut rng, 5, 5);
            let end = words[rng.below(words.len())].clone();
            if begin == end {
                continue;
            }
            check_with(
                &begin,
                &end,
                &words,
                &reference(&begin, &end, &words),
                false,
            );
        }
    }

    /// Mali slučajni rečnici: svih pet načina mora da da isti spisak.
    #[test]
    fn random_against_reference() {
        let mut rng = Rng(11);
        for round in 0..3_000 {
            let len = 1 + rng.below(4);
            let letters = 2 + rng.below(4);
            let n = 1 + rng.below(13);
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
            check_with(&begin, &end, &words, &reference(&begin, &end, &words), true);
        }
    }
}
