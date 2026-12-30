//! LeetCode 460: LFU Cache. https://leetcode.com/problems/lfu-cache/
//!
//! Keš sa najviše `capacity` ključeva. `get(key)` vraća vrednost ili −1, a
//! `put(key, value)` upisuje; oba se računaju kao korišćenje ključa. Kad je
//! keš pun, nov ključ istiskuje onaj sa najmanje korišćenja, a među takvima
//! onaj koji najduže nije korišćen. Oba poziva treba da budu O(1) u proseku.
//!
//! Danas zadatak garantuje kapacitet bar 1. Ranije je dozvoljavao i 0, pa
//! rešenja rade i tada: takav keš ništa ne pamti.

pub mod count_lists;
pub mod ordered_set;
pub mod scan_all;

/// Jedan poziv posle konstruktora.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Get(i32),
    Put(i32, i32),
}

/// Pravi keš kapaciteta `capacity`, izvrši sve pozive i vrati rezultate
/// svih `get` poziva, redom.
pub type Runner = fn(i32, &[Op]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
#[macro_export]
macro_rules! runner {
    ($cache:ty) => {
        |capacity: i32, ops: &[$crate::Op]| -> Vec<i32> {
            let mut cache = <$cache>::new(capacity);
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    $crate::Op::Get(key) => out.push(cache.get(key)),
                    $crate::Op::Put(key, value) => cache.put(key, value),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("scan_all", runner!(scan_all::LFUCache)),
    ("ordered_set", runner!(ordered_set::LFUCache)),
    ("count_lists", runner!(count_lists::LFUCache)),
];

#[cfg(test)]
mod tests {
    use super::Op::{Get, Put};
    use super::*;

    /// Prost uzor bez ijedne pametne strukture. Uz svaki ključ stoje sva
    /// vremena njegovog korišćenja. `by_count` bira LFU, inače je LRU.
    fn reference(capacity: usize, ops: &[Op], by_count: bool) -> Vec<i32> {
        let mut all: Vec<(i32, i32, Vec<usize>)> = Vec::new();
        let mut out = Vec::new();
        for (time, &op) in ops.iter().enumerate() {
            let (Get(key) | Put(key, _)) = op;
            let place = all.iter().position(|entry| entry.0 == key);
            if let Some(at) = place {
                all[at].2.push(time);
            }
            match (op, place) {
                (Get(_), at) => out.push(at.map_or(-1, |at| all[at].1)),
                (Put(_, value), Some(at)) => all[at].1 = value,
                (Put(_, value), None) => {
                    if all.len() == capacity {
                        let rank = |uses: &Vec<usize>| {
                            let count = if by_count { uses.len() } else { 0 };
                            (count, *uses.last().unwrap())
                        };
                        let Some(worst) = (0..all.len()).min_by_key(|&i| rank(&all[i].2)) else {
                            continue;
                        };
                        all.remove(worst);
                    }
                    all.push((key, value, vec![time]));
                }
            }
        }
        out
    }

    fn check(capacity: i32, ops: &[Op], expected: &[i32]) {
        for (name, run) in SOLUTIONS {
            let got = run(capacity, ops);
            assert!(
                got == expected,
                "{name}: kapacitet {capacity}, {} poziva",
                ops.len()
            );
        }
    }

    fn check_reference(capacity: i32, ops: &[Op]) {
        check(capacity, ops, &reference(capacity as usize, ops, true));
    }

    #[test]
    fn leetcode_example() {
        let ops = [
            Put(1, 1),
            Put(2, 2),
            Get(1),
            Put(3, 3),
            Get(2),
            Get(3),
            Put(4, 4),
            Get(1),
            Get(3),
            Get(4),
        ];
        check(2, &ops, &[1, -1, 3, -1, 3, 4]);
        check_reference(2, &ops);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        let mut ops = vec![Put(1, 1), Put(2, 2), Put(3, 3), Get(1), Get(2)];
        ops.extend([Put(4, 4), Get(3), Put(5, 5), Put(1, 9)]);
        ops.extend([Get(5), Put(6, 6), Get(2)]);
        check(3, &ops, &[1, 2, -1, 5, -1]);
        ops.extend([1, 4, 5, 6].map(Get));
        check(3, &ops, &[1, 2, -1, 5, -1, 9, -1, 5, 6]);
    }

    #[test]
    fn capacity_zero_keeps_nothing() {
        check(0, &[Put(0, 0), Get(0), Put(0, 5), Get(0)], &[-1, -1]);
    }

    #[test]
    fn capacity_one() {
        // Ni sto korišćenja ne čuva ključ kad je jedini.
        let mut ops = vec![Put(1, 1)];
        ops.extend([Get(1); 100]);
        ops.extend([Put(2, 2), Get(1), Get(2)]);
        let mut expected = vec![1; 100];
        expected.extend([-1, 2]);
        check(1, &ops, &expected);
    }

    #[test]
    fn put_of_existing_key_counts_as_use() {
        // Ključ 1 ima dva korišćenja samo zbog drugog upisa.
        let ops = [Put(1, 1), Put(1, 7), Put(2, 2), Put(3, 3), Get(1), Get(2)];
        check(2, &ops, &[7, -1]);
    }

    #[test]
    fn tie_goes_to_least_recently_used() {
        // Oba imaju po dva korišćenja, a ključ 2 je korišćen ranije.
        let ops = [
            Put(1, 1),
            Put(2, 2),
            Get(2),
            Get(1),
            Put(3, 3),
            Get(2),
            Get(1),
        ];
        check(2, &ops, &[2, 1, -1, 1]);
    }

    #[test]
    fn miss_is_not_a_use_and_history_is_forgotten() {
        // Ključ 1 se vraća posle izbacivanja i kreće od 1, a ne od 3.
        let ops = [
            Put(1, 1),
            Get(1),
            Get(1),
            Put(2, 2),
            Get(2),
            Get(2),
            Get(2),
            Put(3, 3),
            Get(1),
            Put(1, 4),
            Get(3),
            Put(4, 5),
            Get(1),
            Get(2),
        ];
        check(2, &ops, &[1, 1, 2, 2, 2, -1, -1, -1, 2]);
        check_reference(2, &ops);
    }

    /// Najmanji broj raste kroz više lista, pa se vraća na 1.
    #[test]
    fn minimum_climbs_and_returns() {
        let mut ops = vec![Put(1, 1), Put(2, 2)];
        for _ in 0..20 {
            ops.extend([Get(1), Get(2)]);
        }
        ops.extend([Put(3, 3), Get(1), Put(4, 4), Get(3), Get(2), Get(4)]);
        check_reference(2, &ops);
    }

    fn random_ops(seed: u64, len: usize, keys: u64) -> Vec<Op> {
        let mut state = seed;
        let mut next = move || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state >> 20
        };
        (0..len)
            .map(|_| {
                // Manji od dva slučajna: neki ključevi su češći.
                let key = (next() % keys).min(next() % keys) as i32;
                if next() % 2 == 0 {
                    Get(key)
                } else {
                    Put(key, (next() % 1_000_000_001) as i32)
                }
            })
            .collect()
    }

    #[test]
    fn random_against_reference() {
        for seed in 1..=3_000_u64 {
            let ops = random_ops(seed * 7919, 80, 2 + seed % 12);
            check_reference((seed % 8) as i32, &ops);
        }
    }

    /// Najveća ograničenja: kapacitet 10⁴, 2 · 10⁵ poziva, ključ do 10⁵.
    #[test]
    fn largest_inputs() {
        let ops = random_ops(12345, 200_000, 11_000);
        let keys: std::collections::HashSet<i32> =
            ops.iter().map(|&(Get(k) | Put(k, _))| k).collect();
        assert!(keys.len() > 10_000, "keš mora da se prepuni");
        check(10_000, &ops, &SOLUTIONS[1].1(10_000, &ops));
        // Uzor je spor, pa proverava manji keš.
        check_reference(300, &ops[..20_000]);
        // Jedan ključ skuplja sva korišćenja, pa lista za svaki broj.
        let mut ops = vec![Put(100_000, 1_000_000_000), Put(0, 0)];
        ops.resize(200_000, Get(100_000));
        check(2, &ops, &vec![1_000_000_000; 199_998]);
    }

    fn hits(answers: &[i32]) -> usize {
        answers.iter().filter(|&&value| value >= 0).count()
    }

    /// Čita ključ, a kad ga nema, upiše ga, kao pravi program sa kešom.
    fn read(keys: impl Iterator<Item = i32>, capacity: usize, by_count: bool) -> Vec<i32> {
        // Upis posle promašaja: spisak poziva zavisi od odgovora, pa se
        // gradi korak po korak i svaki put pušta iz početka.
        let mut ops = Vec::new();
        let mut out = Vec::new();
        for key in keys {
            ops.push(Get(key));
            out = reference(capacity, &ops, by_count);
            if out.last() == Some(&-1) {
                ops.push(Put(key, key));
            }
        }
        if by_count {
            check(capacity as i32, &ops, &out);
        }
        out
    }

    /// Brojke iz poređenja LFU i LRU na stranici.
    #[test]
    fn lfu_and_lru_hits() {
        // Pet stalnih ključeva se pročita dvaput, pa pregled deset novih.
        let round = |r: i32| {
            (0..10)
                .map(|i| i % 5)
                .chain((0..10).map(move |i| 100 + r * 10 + i))
        };
        let scans = || (0..20).flat_map(round);
        assert_eq!(scans().count(), 400);
        assert_eq!(hits(&read(scans(), 10, true)), 195);
        assert_eq!(hits(&read(scans(), 10, false)), 100);
        // Deset ključeva po deset puta, pa deset drugih po deset puta.
        let shift = || (0..200).map(|i| i % 10 + i / 100 * 10);
        assert_eq!(hits(&read(shift(), 10, true)), 90);
        assert_eq!(hits(&read(shift(), 10, false)), 180);
    }
}
