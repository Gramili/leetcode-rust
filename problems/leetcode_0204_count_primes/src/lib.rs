//! LeetCode 204: Count Primes.
//! https://leetcode.com/problems/count-primes/
//!
//! Koliko ima prostih brojeva strogo manjih od n, za n do 5.000.000.

pub mod linear_sieve;
pub mod segmented_sieve;
pub mod sieve;
pub mod trial_division;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("trial_division", trial_division::count_primes),
    ("sieve", sieve::count_primes),
    ("linear_sieve", linear_sieve::count_primes),
    ("segmented_sieve", segmented_sieve::count_primes),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    /// Bez probnog deljenja, koje je za velike granice sporo.
    fn check_sieves(n: i32, expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(10, 4);
        check(0, 0);
        check(1, 0);
    }

    /// Granica se ne broji, ni kad je i sama prost broj.
    #[test]
    fn limit_is_excluded() {
        check(2, 0);
        check(3, 1);
        check(4, 2);
        check(5, 2);
        check(6, 3);
        check(53, 15);
        check(54, 16);
    }

    /// Kvadrat prostog broja briše samo taj broj, pa se tu vidi da li je
    /// granica za p ispravna.
    #[test]
    fn around_squares() {
        for p in [3, 5, 7, 11, 13, 101] {
            let square = p * p;
            let before = sieve::count_primes(square);
            check(square, before);
            // ni p² ni p² + 1 (paran broj) nisu prosti
            check(square + 1, before);
            check(square + 2, before);
        }
    }

    #[test]
    fn every_small_limit() {
        let prime = |k: i32| k >= 2 && (2..k).all(|d| k % d != 0);
        let mut expected = 0;
        for n in 0..2_000 {
            check(n, expected);
            expected += i32::from(prime(n));
        }
    }

    /// Poznate vrednosti broja prostih ispod stepena deset.
    #[test]
    fn known_counts() {
        check(100, 25);
        check(1_000, 168);
        check(10_000, 1_229);
        check_sieves(100_000, 9_592);
        check_sieves(1_000_000, 78_498);
        check_sieves(5_000_000, 348_513);
    }

    /// Jedan blok pokriva 65.536 brojeva: granice tik oko spojeva blokova.
    #[test]
    fn around_block_borders() {
        for blocks in 1..=4 {
            for n in blocks * 65_536 - 3..=blocks * 65_536 + 3 {
                check_sieves(n, sieve::count_primes(n));
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..60 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = ((state >> 20) % 400_000) as i32;
            check_sieves(n, sieve::count_primes(n));
        }
    }
}
