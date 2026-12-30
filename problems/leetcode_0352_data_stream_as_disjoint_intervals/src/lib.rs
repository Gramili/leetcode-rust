//! LeetCode 352: Data Stream as Disjoint Intervals.
//! https://leetcode.com/problems/data-stream-as-disjoint-intervals/
//!
//! Nenegativni celi brojevi stižu jedan po jedan. Struktura `SummaryRanges`
//! ima `add_num`, koji prima broj, i `get_intervals`, koji sve do sada
//! viđene brojeve vraća kao uređen spisak razdvojenih opsega
//! `[početak, kraj]`. Vrednosti su od 0 do 10^4, poziva je najviše 3 · 10^4,
//! a među njima `get_intervals` najviše 100. Dodatno: šta ako se opsezi
//! često spajaju, pa ih je mnogo manje nego brojeva?

pub mod bit_table;
pub mod number_set;
pub mod range_map;
pub mod sorted_ranges;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    Add(i32),
    Get,
}

/// Napravi praznu strukturu, izvrši pozive redom i vrati sve spiskove opsega.
pub type Runner = fn(&[Call]) -> Vec<Vec<Vec<i32>>>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |calls: &[Call]| {
            let mut summary = $module::SummaryRanges::new();
            let mut answers = Vec::new();
            for &call in calls {
                match call {
                    Call::Add(value) => summary.add_num(value),
                    Call::Get => answers.push(summary.get_intervals()),
                }
            }
            answers
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("number_set", runner!(number_set)),
    ("sorted_ranges", runner!(sorted_ranges)),
    ("range_map", runner!(range_map)),
    ("bit_table", runner!(bit_table)),
];

#[cfg(test)]
mod tests {
    use super::Call::{Add, Get};
    use super::*;

    /// Prost oblik: tabela viđenih, pročitana vrednost po vrednost.
    fn simple(calls: &[Call]) -> Vec<Vec<Vec<i32>>> {
        // jedno mesto više od najvećeg broja: poslednji opseg se tu zatvara
        let largest = calls.iter().map(|call| match *call {
            Add(value) => value as usize,
            Get => 0,
        });
        let mut seen = vec![false; largest.max().unwrap_or(0) + 2];
        let mut answers = Vec::new();
        for call in calls {
            match *call {
                Add(value) => seen[value as usize] = true,
                Get => {
                    let mut ranges = Vec::new();
                    let mut start = None;
                    for (v, &here) in seen.iter().enumerate() {
                        match (here, start) {
                            (true, None) => start = Some(v as i32),
                            (false, Some(from)) => {
                                ranges.push(vec![from, v as i32 - 1]);
                                start = None;
                            }
                            _ => {}
                        }
                    }
                    answers.push(ranges);
                }
            }
        }
        answers
    }

    fn check(calls: &[Call]) {
        let expected = simple(calls);
        for (name, run) in SOLUTIONS {
            assert_eq!(run(calls), expected, "{name}: {calls:?}");
        }
    }

    /// Pitanje posle svakog dodatog broja.
    fn ask_each(numbers: impl IntoIterator<Item = i32>) -> Vec<Call> {
        numbers.into_iter().flat_map(|v| [Add(v), Get]).collect()
    }

    fn generator() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn leetcode_example() {
        let calls = ask_each([1, 3, 7, 2, 6]);
        let expected: [&[[i32; 2]]; 5] = [
            &[[1, 1]],
            &[[1, 1], [3, 3]],
            &[[1, 1], [3, 3], [7, 7]],
            &[[1, 3], [7, 7]],
            &[[1, 3], [6, 7]],
        ];
        assert_eq!(simple(&calls), expected);
        check(&calls);
    }

    #[test]
    fn repeated_and_joining() {
        check(&ask_each([5, 5, 5])); // isti broj
        check(&ask_each([1, 2, 3, 2, 1, 3])); // već unutar opsega
        check(&ask_each([1, 3, 2, 2])); // spaja dva opsega
        check(&ask_each([4, 5, 8, 9, 6, 7, 1, 3, 2])); // spaja duže
        check(&ask_each([10, 12, 14, 16, 13, 11, 15])); // spajanje redom
        check(&ask_each([3, 1])); // rupa od jednog broja ostaje
    }

    #[test]
    fn borders() {
        check(&[]);
        check(&[Get]); // pitanje pre prvog broja
        check(&[Get, Add(0), Get, Get]);
        check(&ask_each([0, 1, 10_000, 9_999, 0, 10_000]));
        check(&ask_each([10_000, 0]));
        // ivice reči od 64 bita u rešenju `bit_table`
        check(&ask_each([63, 64, 62, 65, 127, 128, 0]));
        check(&ask_each((0..=130).chain(9_980..=10_000)));
        check(&ask_each([9_983, 9_984, 9_985]));
    }

    /// Svi redosledi do 7 brojeva iz malog raspona, sa ponavljanjem.
    #[test]
    fn every_short_order() {
        for n in 1..=6_u32 {
            for code in 0..6_i32.pow(n) {
                check(&ask_each((0..n).map(|i| code / 6_i32.pow(i) % 6)));
            }
        }
    }

    #[test]
    fn random_calls() {
        let mut below = generator();
        for round in 0..2_000 {
            let top = [6, 30, 200, 10_001][round % 4];
            let calls: Vec<Call> = (0..below(80))
                .map(|_| match below(4) {
                    0 => Get,
                    _ => Add(below(top) as i32),
                })
                .collect();
            check(&calls);
        }
    }

    /// 30.000 poziva, od toga 100 pitanja: najviše što zadatak dozvoljava.
    #[test]
    fn most_calls() {
        let mut below = generator();
        let random: Vec<i32> = (0..29_900).map(|_| below(10_001) as i32).collect();
        // opadajući parni, pa neparni: prvo 5.001 opseg, zatim samo spajanja
        let apart = (0..29_900).map(|i| match i % 10_001 {
            i if i <= 5_000 => 10_000 - 2 * i,
            i => 2 * (i - 5_001) + 1,
        });
        let rising = (0..29_900).map(|i| i % 10_001);
        for numbers in [random, apart.collect(), rising.collect()] {
            let mut calls = Vec::new();
            for part in numbers.chunks(299) {
                calls.extend(part.iter().map(|&v| Add(v)));
                calls.push(Get);
            }
            assert_eq!(calls.len(), 30_000);
            check(&calls);
        }
    }

    /// Dodatno pitanje: opsega je malo i kad je brojeva mnogo.
    #[test]
    fn everything_becomes_one() {
        for (name, run) in SOLUTIONS {
            let mut calls: Vec<Call> = (0..=10_000).step_by(2).map(Add).collect();
            calls.push(Get);
            calls.extend((1..10_000).step_by(2).map(Add));
            calls.push(Get);
            let answers = run(&calls);
            assert_eq!(answers[0].len(), 5_001, "{name}");
            assert_eq!(answers[1], [[0, 10_000]], "{name}");
        }
    }
}
