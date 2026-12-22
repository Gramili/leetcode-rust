//! LeetCode 211: Design Add and Search Words Data Structure.
//! https://leetcode.com/problems/design-add-and-search-words-data-structure/
//!
//! Struktura sa dve naredbe: `add_word(word)` i `search(word)`. U traženom
//! tekstu tačka stoji umesto bilo kog jednog slova. Reči imaju od 1 do 25
//! malih engleskih slova, u traženom tekstu su najviše dve tačke, a svih
//! poziva zajedno je najviše 10⁴. Rešenja rade za bilo koji broj tačaka.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `WordDictionary`, a
//! `SOLUTIONS` za svaku daje funkciju koja izvrši spisak naredbi.

pub mod branching_trie;
pub mod by_length;
pub mod letter_sets;

use std::any::Any;
use std::time::{Duration, Instant};

#[derive(Clone, Debug, PartialEq)]
pub enum Op {
    Add(String),
    Search(String),
}

/// Šta je ostalo posle naredbi: odgovori, vreme drugog spiska, i sama
/// struktura, da onaj ko meri odluči kada će je osloboditi.
pub struct Outcome {
    pub answers: Vec<bool>,
    pub spent: Duration,
    pub dictionary: Box<dyn Any>,
}

/// Nova struktura, pa naredbe iz prvog spiska (priprema), pa iz drugog.
/// Odgovori i vreme su samo za drugi.
pub type Runner = fn(Vec<Op>, Vec<Op>) -> Outcome;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |before: Vec<Op>, ops: Vec<Op>| {
            let mut dictionary = $module::WordDictionary::new();
            let mut answers = Vec::with_capacity(before.len().max(ops.len()));
            let mut run = |ops: Vec<Op>| {
                answers.clear();
                let start = Instant::now();
                for op in ops {
                    match op {
                        Op::Add(word) => dictionary.add_word(word),
                        Op::Search(word) => answers.push(dictionary.search(word)),
                    }
                }
                start.elapsed()
            };
            run(before);
            let spent = run(ops);
            Outcome {
                answers,
                spent,
                dictionary: Box::new(dictionary),
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("by_length", runner!(by_length)),
    ("branching_trie", runner!(branching_trie)),
    ("letter_sets", runner!(letter_sets)),
];

#[cfg(test)]
mod tests {
    use super::Op::{Add, Search};
    use super::*;

    fn check(ops: &[Op], expected: &[bool]) {
        for (name, run) in SOLUTIONS {
            let got = run(vec![], ops.to_vec()).answers;
            assert_eq!(got, expected, "{name}: {ops:?}");
        }
    }

    fn add(word: &str) -> Op {
        Add(word.into())
    }

    fn search(word: &str) -> Op {
        Search(word.into())
    }

    /// Tačno po definiciji: spisak reči i poređenje sa svakom.
    fn by_definition(ops: &[Op]) -> Vec<bool> {
        let mut words: Vec<Vec<char>> = Vec::new();
        let mut out = Vec::new();
        for op in ops {
            match op {
                Add(word) => words.push(word.chars().collect()),
                Search(text) => {
                    let text: Vec<char> = text.chars().collect();
                    let fits = |word: &Vec<char>| {
                        word.len() == text.len()
                            && (0..text.len()).all(|i| text[i] == '.' || text[i] == word[i])
                    };
                    out.push(words.iter().any(fits));
                }
            }
        }
        out
    }

    #[test]
    fn leetcode_example() {
        let ops = [
            add("bad"),
            add("dad"),
            add("mad"),
            search("pad"),
            search("bad"),
            search(".ad"),
            search("b.."),
        ];
        check(&ops, &[false, true, true, true]);
    }

    #[test]
    fn edges() {
        // Prazna struktura.
        check(&[search("a"), search(".")], &[false; 2]);
        // Put postoji, ali na kraju nije kraj reči; tačka nije prazan tekst.
        let ops = [
            add("apple"),
            search("app"),
            search("..."),
            search("....."),
            search("......"),
            search("apple."),
        ];
        check(&ops, &[false, false, true, false, false]);
        // Ista reč dvaput, i reč koja je početak druge.
        let ops = [
            add("so"),
            add("so"),
            add("sok"),
            search("s."),
            search(".o"),
            search(".."),
            search(".ok"),
            search("."),
        ];
        check(&ops, &[true, true, true, true, false]);
        // Slova su na pravim mestima, ali nijedna reč nema oba.
        let ops = [
            add("ab"),
            add("cd"),
            search("ad"),
            search("a."),
            search(".d"),
        ];
        check(&ops, &[false, true, true]);
    }

    #[test]
    fn more_than_one_block() {
        // Granica između dva bloka bitova je posle svake 128. reči.
        let word = |i: usize| {
            let letter = |x: usize| char::from(b'a' + (x % 26) as u8);
            String::from_iter([letter(i / 26), letter(i)])
        };
        for count in [127, 128, 129, 257] {
            let mut ops: Vec<Op> = (0..count).map(|i| Add(word(i))).collect();
            ops.extend((0..300).map(|i| Search(word(i))));
            let expected: Vec<bool> = (0..300).map(|i| i < count).collect();
            check(&ops, &expected);
        }
    }

    #[test]
    fn largest_input() {
        // 9.990 reči od 25 slova koje se razlikuju tek na kraju.
        let word = |i: usize| {
            let tail: String = (0..3)
                .map(|k| char::from(b'a' + (i / 26_usize.pow(k) % 26) as u8))
                .collect();
            format!("{}{tail}", "a".repeat(22))
        };
        let mut ops: Vec<Op> = (0..9_990).map(|i| Add(word(i))).collect();
        ops.push(Search(word(9_989)));
        ops.push(Search(word(9_990)));
        ops.push(search(&format!("..{}", "a".repeat(23))));
        ops.push(search(&format!("..{}b", "a".repeat(22))));
        ops.push(search(&format!("{}z", ".".repeat(24))));
        ops.push(search(&".".repeat(25)));
        ops.push(search(&".".repeat(24)));
        check(&ops, &[true, false, true, true, false, true, false]);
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
        let mut seen = [0; 2];
        for round in 0..2_000 {
            let letters = 1 + round % 4;
            let ops: Vec<Op> = (0..next(40))
                .map(|_| {
                    let adding = next(2) == 0;
                    let text: String = (0..1 + next(5))
                        .map(|_| match next(3) {
                            0 if !adding => '.',
                            _ => char::from(b'a' + (next(letters) * 25 / 3) as u8),
                        })
                        .collect();
                    if adding { Add(text) } else { Search(text) }
                })
                .collect();
            let expected = by_definition(&ops);
            expected.iter().for_each(|&yes| seen[usize::from(yes)] += 1);
            check(&ops, &expected);
        }
        // Slučajni ulazi moraju da pokriju oba odgovora.
        assert!(seen.iter().all(|&n| n > 3_000), "{seen:?}");
    }
}
