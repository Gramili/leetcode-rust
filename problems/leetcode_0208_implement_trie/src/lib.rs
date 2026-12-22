//! LeetCode 208: Implement Trie (Prefix Tree).
//! https://leetcode.com/problems/implement-trie-prefix-tree/
//!
//! Struktura sa tri naredbe: `insert(word)`, `search(word)` (da li je baš
//! ta reč ubačena) i `starts_with(prefix)` (da li neka ubačena reč tako
//! počinje). Reči i početci imaju od 1 do 2.000 malih engleskih slova, a
//! svih poziva zajedno je najviše 3 · 10⁴.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `Trie`, a
//! `SOLUTIONS` za svaku daje funkciju koja izvrši spisak naredbi.

pub mod all_prefixes;
pub mod arena;
pub mod boxed_children;
pub mod map_children;
pub mod ordered_set;

use std::any::Any;
use std::time::{Duration, Instant};

#[derive(Clone, Debug, PartialEq)]
pub enum Op {
    Insert(String),
    Search(String),
    StartsWith(String),
}

/// Šta je ostalo posle naredbi: odgovori, vreme drugog spiska, i sama
/// struktura, da onaj ko meri odluči kada će je osloboditi.
pub struct Outcome {
    pub answers: Vec<bool>,
    pub spent: Duration,
    pub trie: Box<dyn Any>,
}

/// Nova struktura, pa naredbe iz prvog spiska (priprema), pa iz drugog.
/// Odgovori i vreme su samo za drugi.
pub type Runner = fn(Vec<Op>, Vec<Op>) -> Outcome;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |before: Vec<Op>, ops: Vec<Op>| {
            let mut trie = $module::Trie::new();
            let mut answers = Vec::with_capacity(before.len().max(ops.len()));
            let mut run = |ops: Vec<Op>| {
                answers.clear();
                let start = Instant::now();
                for op in ops {
                    match op {
                        Op::Insert(word) => trie.insert(word),
                        Op::Search(word) => answers.push(trie.search(word)),
                        Op::StartsWith(text) => answers.push(trie.starts_with(text)),
                    }
                }
                start.elapsed()
            };
            run(before);
            let spent = run(ops);
            let trie = Box::new(trie);
            Outcome {
                answers,
                spent,
                trie,
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 5] = [
    ("all_prefixes", runner!(all_prefixes)),
    ("ordered_set", runner!(ordered_set)),
    ("map_children", runner!(map_children)),
    ("boxed_children", runner!(boxed_children)),
    ("arena", runner!(arena)),
];

#[cfg(test)]
mod tests {
    use super::Op::{Insert, Search, StartsWith};
    use super::*;

    fn check(ops: &[Op], expected: &[bool]) {
        for (name, run) in SOLUTIONS {
            assert_eq!(run(vec![], ops.to_vec()).answers, expected, "{name}");
        }
    }

    /// Tačno po definiciji: spisak reči i prolaz kroz njega.
    fn by_list(ops: &[Op]) -> Vec<bool> {
        let mut words: Vec<&str> = Vec::new();
        let mut out = Vec::new();
        for op in ops {
            match op {
                Insert(word) => words.push(word),
                Search(word) => out.push(words.contains(&word.as_str())),
                StartsWith(text) => out.push(words.iter().any(|w| w.starts_with(text.as_str()))),
            }
        }
        out
    }

    #[test]
    fn leetcode_example() {
        let ops = [
            Insert("apple".into()),
            Search("apple".into()),
            Search("app".into()),
            StartsWith("app".into()),
            Insert("app".into()),
            Search("app".into()),
        ];
        check(&ops, &[true, false, true, true]);
    }

    #[test]
    fn edges() {
        // Prazna struktura.
        check(&[Search("a".into()), StartsWith("a".into())], &[false; 2]);
        // Duže od ubačene reči; ista reč dvaput; reč je i svoj početak.
        let ops = [
            Insert("ab".into()),
            Insert("ab".into()),
            Search("abc".into()),
            StartsWith("abc".into()),
            StartsWith("ab".into()),
            Search("ab".into()),
            Search("b".into()),
        ];
        check(&ops, &[false, false, true, true, false]);
        // Kraća reč prvo, pa duža: oznaka kraće mora da ostane.
        let ops = [
            Insert("so".into()),
            Insert("sok".into()),
            Search("so".into()),
            Search("sok".into()),
            Search("s".into()),
            StartsWith("z".into()),
        ];
        check(&ops, &[true, true, false, false]);
    }

    #[test]
    fn longest_words() {
        // Najduže reči, razlika tek na poslednjem slovu.
        let base = "z".repeat(1_999);
        let word = |end: char| format!("{base}{end}");
        let ops = [
            Insert(word('a')),
            Insert(word('z')),
            Search(word('a')),
            Search(word('b')),
            StartsWith(base.clone()),
            Search(base.clone()),
            Search(word('z')),
        ];
        check(&ops, &[true, false, true, false, true]);
    }

    #[test]
    fn largest_number_of_calls() {
        // 30.000 poziva: 15.000 reči, pa pitanje za svaku.
        let word = |mut i: usize| -> String {
            let mut out = String::new();
            for _ in 0..4 {
                out.push((b'a' + (i % 26) as u8) as char);
                i /= 26;
            }
            out
        };
        let mut ops: Vec<Op> = (0..15_000).map(|i| Insert(word(i))).collect();
        ops.extend((0..15_000).map(|i| Search(word(i * 2))));
        let expected: Vec<bool> = (0..15_000).map(|i| i * 2 < 15_000).collect();
        check(&ops, &expected);
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..1_500 {
            // Malo različitih slova, da se početci stalno dele.
            let letters = 1 + round % 4;
            let ops: Vec<Op> = (0..next(40))
                .map(|_| {
                    let text: String = (0..1 + next(6))
                        .map(|_| (b'a' + (next(letters) * 25 / 3) as u8) as char)
                        .collect();
                    match next(3) {
                        0 => Insert(text),
                        1 => Search(text),
                        _ => StartsWith(text),
                    }
                })
                .collect();
            check(&ops, &by_list(&ops));
        }
    }
}
