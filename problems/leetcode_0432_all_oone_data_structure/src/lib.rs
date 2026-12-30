//! LeetCode 432: All O`one Data Structure.
//! https://leetcode.com/problems/all-oone-data-structure/
//!
//! Brojač tekstova: `inc` povećava broj ključa za jedan, `dec` ga smanjuje
//! (na nuli ključ nestaje), a `get_max_key` i `get_min_key` vraćaju neki
//! ključ sa najvećim, odnosno najmanjim brojem, ili prazan tekst. Sve
//! četiri radnje treba da budu O(1) u proseku.
//!
//! Kad više ključeva ima isti broj, tačan je bilo koji. Zato testovi ne
//! porede sam ključ, nego njegov broj.

pub mod group_list;
pub mod ordered_set;
pub mod scan_counts;
pub mod sorted_blocks;

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Call {
    Inc(String),
    Dec(String),
    GetMaxKey,
    GetMinKey,
}

/// Izvrši sve pozive nad novom strukturom i vrati odgovore svih
/// `get_max_key` i `get_min_key` poziva, redom.
pub type Runner = fn(Vec<Call>) -> Vec<String>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |calls: Vec<Call>| -> Vec<String> {
            let mut all = $module::AllOne::new();
            let mut out = Vec::new();
            for call in calls {
                match call {
                    Call::Inc(key) => all.inc(key),
                    Call::Dec(key) => all.dec(key),
                    Call::GetMaxKey => out.push(all.get_max_key()),
                    Call::GetMinKey => out.push(all.get_min_key()),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("scan_counts", runner!(scan_counts)),
    ("ordered_set", runner!(ordered_set)),
    ("group_list", runner!(group_list)),
    ("sorted_blocks", runner!(sorted_blocks)),
];

#[cfg(test)]
mod tests {
    use super::Call::{GetMaxKey, GetMinKey};
    use super::*;
    use std::collections::HashMap;

    fn inc(key: &str) -> Call {
        Call::Inc(key.to_string())
    }

    fn dec(key: &str) -> Call {
        Call::Dec(key.to_string())
    }

    /// Za svaki upit: najveći ili najmanji broj u tom trenutku, i svi
    /// ključevi koji ga imaju. Prost uzor, bez ijednog rešenja.
    fn accepted(calls: &[Call]) -> Vec<Vec<String>> {
        let mut counts: HashMap<&str, i32> = HashMap::new();
        let mut out = Vec::new();
        for call in calls {
            let wanted = match call {
                Call::Inc(key) => {
                    *counts.entry(key).or_insert(0) += 1;
                    continue;
                }
                Call::Dec(key) => {
                    *counts.get_mut(key.as_str()).expect("ključ postoji") -= 1;
                    counts.retain(|_, count| *count > 0);
                    continue;
                }
                GetMaxKey => counts.values().max().copied(),
                GetMinKey => counts.values().min().copied(),
            };
            out.push(match wanted {
                None => vec![String::new()],
                Some(count) => counts
                    .iter()
                    .filter(|entry| *entry.1 == count)
                    .map(|entry| entry.0.to_string())
                    .collect(),
            });
        }
        out
    }

    fn check(calls: &[Call]) {
        let accepted = accepted(calls);
        for (name, run) in SOLUTIONS {
            let got = run(calls.to_vec());
            assert_eq!(got.len(), accepted.len(), "{name}");
            for (i, (key, good)) in got.iter().zip(&accepted).enumerate() {
                assert!(good.contains(key), "{name}, upit {i}: {key:?} {good:?}");
            }
        }
    }

    /// Kad je odgovor jednoznačan, sme da se uporedi i sam ključ.
    fn check_exact(calls: &[Call], expected: &[&str]) {
        check(calls);
        for (name, run) in SOLUTIONS {
            assert_eq!(run(calls.to_vec()), expected, "{name}");
        }
    }

    #[test]
    fn leetcode_example() {
        // Prva dva odgovora su "hello"; posle inc("leet") najmanji je "leet".
        let calls = [
            inc("hello"),
            inc("hello"),
            GetMaxKey,
            GetMinKey,
            inc("leet"),
            GetMaxKey,
            GetMinKey,
        ];
        check_exact(&calls, &["hello", "hello", "hello", "leet"]);
    }

    #[test]
    fn empty_structure_gives_empty_text() {
        check_exact(&[GetMaxKey, GetMinKey], &["", ""]);
        // Prazna i pošto je jedini ključ pao na nulu, pa opet puna.
        let calls = [
            inc("a"),
            dec("a"),
            GetMaxKey,
            GetMinKey,
            inc("b"),
            GetMaxKey,
            GetMinKey,
        ];
        check_exact(&calls, &["", "", "b", "b"]);
    }

    #[test]
    fn key_disappears_at_zero() {
        // Da "a" ostane sa brojem 0, bio bi pogrešno najmanji.
        let calls = [inc("a"), inc("b"), inc("b"), dec("a"), GetMinKey];
        check_exact(&calls, &["b"]);
    }

    #[test]
    fn deleted_key_starts_again_from_one() {
        let mut calls = vec![inc("a"), inc("a"), dec("a"), dec("a"), inc("a")];
        calls.extend([inc("b"), inc("b"), GetMaxKey, GetMinKey]);
        check_exact(&calls, &["b", "a"]);
    }

    #[test]
    fn dec_of_unknown_key_is_ignored() {
        // LeetCode to ne šalje, ali ne sme da pokvari strukturu.
        for (name, run) in SOLUTIONS {
            let calls = vec![dec("x"), inc("a"), dec("x"), GetMaxKey, GetMinKey];
            assert_eq!(run(calls), ["a", "a"], "{name}");
        }
    }

    #[test]
    fn group_in_the_middle_empties_and_returns() {
        // Brojevi 1, 2, 3; srednji ključ ide gore, dole, pa opet gore.
        let mut calls = vec![inc("a")];
        for (key, times) in [("b", 2), ("c", 3)] {
            calls.extend((0..times).map(|_| inc(key)));
        }
        let walk = [inc("b"), dec("b"), dec("b"), inc("b"), inc("b"), inc("b")];
        for step in walk {
            calls.extend([step, GetMaxKey, GetMinKey]);
        }
        check(&calls);
        calls.extend([inc("b"), GetMaxKey, dec("a"), GetMinKey]);
        check(&calls);
    }

    #[test]
    fn new_group_between_distant_counts() {
        // Brojevi 1 i 6: nova grupa 5, pa 4, nastaje između njih.
        let mut calls = vec![inc("low")];
        calls.extend((0..6).map(|_| inc("high")));
        for _ in 0..5 {
            calls.extend([dec("high"), GetMaxKey, GetMinKey]);
        }
        check(&calls);
    }

    fn numbers(seed: u64) -> impl FnMut(usize) -> usize {
        let mut state = seed;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    /// Slučajni pozivi; `dec` se šalje samo za ključ koji postoji.
    fn random_calls(seed: u64, len: usize, keys: usize, up: usize) -> Vec<Call> {
        let mut next = numbers(seed);
        let mut live: Vec<(String, i32)> = Vec::new();
        let mut calls = Vec::with_capacity(len);
        while calls.len() < len {
            match next(12) {
                0 => calls.push(GetMaxKey),
                1 => calls.push(GetMinKey),
                roll if roll < 2 + up || live.is_empty() => {
                    let key = format!("k{}", next(keys));
                    match live.iter_mut().find(|entry| entry.0 == key) {
                        Some(entry) => entry.1 += 1,
                        None => live.push((key.clone(), 1)),
                    }
                    calls.push(Call::Inc(key));
                }
                _ => {
                    let at = next(live.len());
                    calls.push(dec(&live[at].0));
                    live[at].1 -= 1;
                    if live[at].1 == 0 {
                        live.swap_remove(at);
                    }
                }
            }
        }
        calls
    }

    #[test]
    fn random_against_reference() {
        for seed in 1..=2_000_u64 {
            let keys = 1 + seed as usize % 9;
            let up = 3 + seed as usize % 5;
            check(&random_calls(seed * 7919, 80, keys, up));
        }
    }

    /// Najveća ograničenja: 50.000 poziva, ključevi od deset slova.
    #[test]
    fn largest_inputs() {
        check(&random_calls(12345, 50_000, 300, 6));
        let name = |i: usize| format!("{i:010}").replace('0', "x");
        // Svaki poziv nov ključ, pa svi nazad na nulu.
        let mut calls: Vec<Call> = (0..24_998).map(|i| inc(&format!("{i:010}"))).collect();
        calls.push(GetMaxKey);
        calls.extend((1..24_998).map(|i| dec(&format!("{i:010}"))));
        calls.extend([GetMaxKey, GetMinKey, dec("0000000000"), GetMinKey]);
        for (solution, run) in SOLUTIONS {
            let got = run(calls.clone());
            assert_eq!(got[1..], ["0000000000", "0000000000", ""], "{solution}");
        }
        // Jedan ključ do broja 25.000 i nazad.
        let mut calls = vec![inc(&name(7))];
        calls.extend((0..24_999).map(|_| inc("b")));
        calls.extend([GetMaxKey, GetMinKey]);
        calls.extend((0..24_998).map(|_| dec("b")));
        check(&calls);
    }

    /// Stepenice: ključ i ima broj i, pa je grupa najviše moguće.
    #[test]
    fn every_key_in_its_own_group() {
        let mut calls = Vec::new();
        for i in 1..=60 {
            calls.extend((0..i).map(|_| inc(&format!("k{i}"))));
            calls.extend([GetMaxKey, GetMinKey]);
        }
        for i in 1..=60 {
            calls.extend((0..i).map(|_| dec(&format!("k{i}"))));
            calls.extend([GetMaxKey, GetMinKey]);
        }
        check(&calls);
    }
}
