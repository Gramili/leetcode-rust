//! LeetCode 295: Find Median from Data Stream.
//! https://leetcode.com/problems/find-median-from-data-stream/
//!
//! Brojevi stižu jedan po jedan. Struktura `MedianFinder` ima `add_num`,
//! koji dodaje broj, i `find_median`, koji vraća sredinu svih do sada: srednji
//! po veličini, a kad ih je paran broj, prosek dva srednja. Vrednosti su od
//! -10^5 do 10^5, poziva je najviše 5 · 10^4, a pre prvog pitanja postoji bar
//! jedan broj. Dodatno: šta ako su svi brojevi od 0 do 100, ili 99 % njih?

pub mod counting;
pub mod on_demand;
pub mod sorted_vec;
pub mod two_heaps;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    Add(i32),
    Find,
}

/// Napravi praznu strukturu, izvrši pozive redom i vrati sve sredine.
pub type Runner = fn(&[Call]) -> Vec<f64>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |calls: &[Call]| {
            let mut finder = $module::MedianFinder::new();
            let mut medians = Vec::new();
            for &call in calls {
                match call {
                    Call::Add(num) => finder.add_num(num),
                    Call::Find => medians.push(finder.find_median()),
                }
            }
            medians
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("on_demand", runner!(on_demand)),
    ("sorted_vec", runner!(sorted_vec)),
    ("two_heaps", runner!(two_heaps)),
    ("counting", runner!(counting)),
];

#[cfg(test)]
mod tests {
    use super::Call::{Add, Find};
    use super::*;

    /// Prost oblik: kopija se za svako pitanje uredi ispočetka.
    fn simple(calls: &[Call]) -> Vec<f64> {
        let mut seen = Vec::new();
        let mut medians = Vec::new();
        for call in calls {
            match *call {
                Add(num) => seen.push(i64::from(num)),
                Find => {
                    let mut sorted = seen.clone();
                    sorted.sort();
                    let n = sorted.len();
                    medians.push((sorted[(n - 1) / 2] + sorted[n / 2]) as f64 / 2.0);
                }
            }
        }
        medians
    }

    fn check(calls: &[Call]) {
        let expected = simple(calls);
        for (name, run) in SOLUTIONS {
            assert_eq!(run(calls), expected, "{name}: {calls:?}");
        }
    }

    /// Pitanje posle svakog dodatog broja.
    fn ask_each(numbers: impl IntoIterator<Item = i32>) -> Vec<Call> {
        let both = |num| [Add(num), Find];
        numbers.into_iter().flat_map(both).collect()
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
        let calls = [Add(1), Add(2), Find, Add(3), Find];
        assert_eq!(simple(&calls), [1.5, 2.0]);
        check(&calls);
    }

    #[test]
    fn small_and_borders() {
        check(&[Add(7), Find, Find]);
        check(&[Add(100_000), Add(100_000), Find]);
        check(&[Add(-100_000), Add(-100_000), Find, Add(100_000), Find]);
        check(&[Add(-1), Add(0), Find]); // -0,5, a ne 0
        check(&[Add(-3), Add(-2), Find]); // -2,5
        check(&ask_each([5; 9]));
        check(&ask_each([0, 0, 1, 1, 0, 1, 0]));
        check(&ask_each([-100_000, 100_000, -100_000, 100_000, 0]));
        check(&[]);
        check(&[Add(4)]);
    }

    /// Ivice blokova od 500 vrednosti u rešenju `counting`.
    #[test]
    fn block_borders() {
        check(&ask_each([-501, -500, -499, -1, 0, 1, 499, 500, 501]));
        check(&ask_each([499, 500]));
        check(&ask_each([99_999, 100_000, 99_500, 99_499]));
    }

    /// Svi rasporedi kratkih nizova sa malo različitih vrednosti.
    #[test]
    fn every_short_order() {
        for n in 1..=7_u32 {
            for code in 0..4_i32.pow(n) {
                check(&ask_each((0..n).map(|i| code / 4_i32.pow(i) % 4)));
            }
        }
    }

    #[test]
    fn random_calls() {
        let mut below = generator();
        for round in 0..3_000 {
            let top = [3, 100, 2_000, 100_000][round % 4];
            let mut calls = vec![Add(below(2 * top + 1) as i32 - top as i32)];
            for _ in 0..below(60) {
                calls.push(match below(3) {
                    0 => Find,
                    _ => Add(below(2 * top + 1) as i32 - top as i32),
                });
            }
            check(&calls);
        }
    }

    /// Veličine polovina se nikad ne razlikuju za više od jedan, i nijedan
    /// iz manje nije veći od nekog iz veće: to se vidi po odgovoru za svaki
    /// početak rastućeg, opadajućeg i naizmeničnog niza.
    #[test]
    fn ordered_input() {
        let n = 1_500;
        check(&ask_each(0..n));
        check(&ask_each((0..n).rev()));
        check(&ask_each((0..n).map(|i| if i % 2 == 0 { i } else { -i })));
    }

    /// Najviše poziva: 25.000 brojeva, pitanje posle svakog. Prosto uređivanje
    /// je ovde presporo, pa se rešenja porede međusobno.
    #[test]
    fn most_calls() {
        let mut below = generator();
        let random: Vec<i32> = (0..25_000)
            .map(|_| below(200_001) as i32 - 100_000)
            .collect();
        let rising: Vec<i32> = (0..25_000).map(|i| 4 * i).collect();
        for numbers in [random, rising] {
            let calls = ask_each(numbers);
            let expected = SOLUTIONS[1].1(&calls);
            assert_eq!(SOLUTIONS[2].1(&calls), expected);
            assert_eq!(SOLUTIONS[3].1(&calls), expected);
        }
        // Jedno pitanje na kraju mogu sva četiri.
        let mut calls: Vec<Call> = (0..49_999)
            .map(|_| Add(below(200_001) as i32 - 100_000))
            .collect();
        calls.push(Find);
        check(&calls);
    }
}
