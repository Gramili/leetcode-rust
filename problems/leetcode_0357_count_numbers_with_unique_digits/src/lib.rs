//! LeetCode 357: Count Numbers with Unique Digits.
//! https://leetcode.com/problems/count-numbers-with-unique-digits/
//!
//! Koliko brojeva x, 0 <= x < 10^n, nema nijednu cifru dvaput. Za n je
//! dozvoljeno od 0 do 8.

pub mod backtracking;
pub mod brute_force;
pub mod by_length;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::count_numbers_with_unique_digits),
    (
        "backtracking",
        backtracking::count_numbers_with_unique_digits,
    ),
    ("by_length", by_length::count_numbers_with_unique_digits),
];

#[cfg(test)]
mod tests {
    use super::*;

    const KNOWN: [i32; 9] = [1, 10, 91, 739, 5275, 32491, 168571, 712891, 2345851];

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(2), 91, "{name}");
            assert_eq!(solve(0), 1, "{name}");
        }
    }

    /// Ulaza ima samo devet, pa se proveravaju svi. Gruba sila za n = 8
    /// prolazi sto miliona brojeva, i to proverava merenje.
    #[test]
    fn every_input() {
        for (n, expected) in KNOWN.into_iter().enumerate() {
            for (name, solve) in SOLUTIONS {
                if name != "brute_force" || n < 8 {
                    assert_eq!(solve(n as i32), expected, "{name}: {n}");
                }
            }
        }
    }

    /// Uzor koji cifre gleda kao tekst, bez maske.
    #[test]
    fn same_as_text() {
        let mut found = 0;
        let mut limit = 10_i32;
        for x in 0..100_000 {
            if x == limit {
                let n = limit.ilog10();
                assert_eq!(by_length::count_numbers_with_unique_digits(n as i32), found);
                limit *= 10;
            }
            let text = x.to_string();
            let repeats = text.bytes().enumerate().any(|(i, d)| {
                text.as_bytes()[..i].contains(&d) // ista cifra ranije
            });
            found += i32::from(!repeats);
        }
        assert_eq!(by_length::count_numbers_with_unique_digits(5), found);
    }

    /// Van zadatka: od n = 10 odgovor više ne raste.
    #[test]
    fn beyond_ten() {
        let solve = by_length::count_numbers_with_unique_digits;
        assert_eq!(solve(9), 5_611_771);
        for n in [10, 11, 12, 1_000, i32::MAX] {
            assert_eq!(solve(n), 8_877_691, "{n}");
        }
        assert_eq!(
            backtracking::count_numbers_with_unique_digits(11),
            8_877_691
        );
    }
}
