//! LeetCode 379: Design Phone Directory.
//! https://leetcode.com/problems/design-phone-directory/
//!
//! Imenik ima brojeve od 0 do `max_numbers - 1`. `get` izdaje bilo koji
//! slobodan ili vraća -1, `check` kaže da li je broj slobodan, a `release`
//! ga vraća. Brojeva je od 1 do 10.000, a poziva najviše 20.000.
//!
//! Ovo je zadatak sa klasom: `SOLUTIONS` za svako rešenje daje funkciju
//! koja kroz imenik pusti ceo spisak poziva i vrati sve odgovore.

pub mod bit_tree;
pub mod linked_slots;
pub mod queue_and_flags;
pub mod scan_flags;

#[derive(Clone, Copy, Debug)]
pub enum Call {
    Get,
    Check(i32),
    Release(i32),
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Answer {
    Number(i32),
    Free(bool),
    Nothing,
}

pub type Runner = fn(i32, &[Call]) -> Vec<Answer>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |max_numbers: i32, calls: &[Call]| -> Vec<Answer> {
            let mut directory = $module::PhoneDirectory::new(max_numbers);
            calls
                .iter()
                .map(|&call| match call {
                    Call::Get => Answer::Number(directory.get()),
                    Call::Check(number) => Answer::Free(directory.check(number)),
                    Call::Release(number) => {
                        directory.release(number);
                        Answer::Nothing
                    }
                })
                .collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("scan_flags", runner!(scan_flags)),
    ("queue_and_flags", runner!(queue_and_flags)),
    ("linked_slots", runner!(linked_slots)),
    ("bit_tree", runner!(bit_tree)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    /// Bilo koji slobodan broj je tačan, pa se ne porede sami odgovori, nego
    /// osobina: izdat broj je do tada bio slobodan, a -1 dolazi samo kad
    /// slobodnih nema. Skup slobodnih se vodi iz odgovora tog rešenja.
    fn check(max_numbers: i32, calls: &[Call]) {
        for (name, run) in SOLUTIONS {
            verify(name, max_numbers, calls, &run(max_numbers, calls));
        }
    }

    fn verify(name: &str, max_numbers: i32, calls: &[Call], answers: &[Answer]) {
        let mut free: BTreeSet<i32> = (0..max_numbers).collect();
        assert_eq!(answers.len(), calls.len());
        for (i, (&call, &answer)) in calls.iter().zip(answers).enumerate() {
            let good = match (call, answer) {
                (Call::Get, Answer::Number(-1)) => free.is_empty(),
                (Call::Get, Answer::Number(number)) => {
                    // Dva rešenja obećavaju i više: uvek najmanji slobodan.
                    let smallest = free.first() == Some(&number);
                    free.remove(&number)
                        && (smallest || !["scan_flags", "bit_tree"].contains(&name))
                }
                (Call::Check(number), Answer::Free(said)) => said == free.contains(&number),
                (Call::Release(number), Answer::Nothing) => {
                    free.insert(number);
                    true
                }
                _ => false,
            };
            assert!(good, "{name}: poziv {i}, {call:?} -> {answer:?}");
        }
    }

    #[test]
    fn leetcode_example() {
        use Call::{Check, Get, Release};
        check(
            3,
            &[Get, Get, Check(2), Get, Check(2), Release(2), Check(2)],
        );
    }

    #[test]
    fn one_number() {
        use Call::{Check, Get, Release};
        check(
            1,
            &[
                Check(0),
                Release(0),
                Get,
                Get,
                Check(0),
                Release(0),
                Release(0),
                Get,
                Get,
            ],
        );
    }

    /// Zamka: dvaput vraćen broj sme da se izda samo jednom.
    #[test]
    fn double_release() {
        use Call::{Get, Release};
        for number in 0..3 {
            check(
                3,
                &[
                    Get,
                    Get,
                    Get,
                    Release(number),
                    Release(number),
                    Get,
                    Get,
                    Get,
                ],
            );
        }
        // Vraćanje broja koji nikad nije izdat.
        check(3, &[Release(0), Release(2), Get, Get, Get, Get]);
    }

    /// Primeri sa stranice, sa tačnim brojevima koje svako rešenje izdaje.
    #[test]
    fn page_example() {
        use Call::{Check, Get, Release};
        let calls = [
            Get,
            Get,
            Get,
            Get,
            Release(2),
            Release(0),
            Release(2),
            Check(2),
            Get,
            Get,
            Get,
            Get,
            Get,
        ];
        let given = |run: Runner| -> Vec<i32> {
            run(6, &calls)
                .into_iter()
                .filter_map(|a| match a {
                    Answer::Number(number) => Some(number),
                    _ => None,
                })
                .collect()
        };
        assert_eq!(given(SOLUTIONS[0].1), [0, 1, 2, 3, 0, 2, 4, 5, -1]);
        assert_eq!(given(SOLUTIONS[1].1), [0, 1, 2, 3, 4, 5, 2, 0, -1]);
        assert_eq!(given(SOLUTIONS[2].1), [0, 1, 2, 3, 0, 2, 4, 5, -1]);
        assert_eq!(given(SOLUTIONS[3].1), [0, 1, 2, 3, 0, 2, 4, 5, -1]);
        check(6, &calls);
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        // Veličine oko granica reči i sprata u bitovima.
        for size in [1, 2, 3, 7, 63, 64, 65, 127, 128, 129, 4_095, 4_096, 4_097] {
            for round in 0..if size > 1_000 { 6 } else { 300 } {
                // Čas se više izdaje, čas se više vraća.
                let bias = [2, 5, 8][round % 3];
                let calls: Vec<Call> = (0..size * 3 + 10)
                    .map(|_| match below(10) {
                        x if x < bias => Call::Get,
                        9 => Call::Check(below(size) as i32),
                        _ => Call::Release(below(size) as i32),
                    })
                    .collect();
                check(size as i32, &calls);
            }
        }
    }

    /// Najviše što zadatak dozvoljava: svih 10.000 izdato, pa vraćeno.
    #[test]
    fn largest() {
        let all = 10_000;
        let calls: Vec<Call> = (0..all)
            .map(|_| Call::Get)
            .chain((0..all).map(|i| Call::Release(i * 7_919 % all)))
            .chain((0..=all).map(|_| Call::Get))
            .collect();
        check(all, &calls);
    }
}
