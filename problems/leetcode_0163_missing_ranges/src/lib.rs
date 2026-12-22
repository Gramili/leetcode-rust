//! LeetCode 163: Missing Ranges (premium).
//! https://leetcode.com/problems/missing-ranges/
//!
//! Dat je uređen niz različitih celih brojeva `nums`, svi u opsegu
//! [`lower`, `upper`]. Vrati najkraći spisak opsega [a, b] koji zajedno
//! pokrivaju tačno one vrednosti iz [`lower`, `upper`] kojih nema u `nums`.
//! Starija verzija zadatka je vraćala tekst ("2", "4->49"); ovde je novija,
//! sa parovima brojeva.

pub mod divide_conquer;
pub mod one_pass;
pub mod value_by_value;

pub type Solver = fn(Vec<i32>, i32, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("value_by_value", value_by_value::find_missing_ranges),
    ("one_pass", one_pass::find_missing_ranges),
    ("divide_conquer", divide_conquer::find_missing_ranges),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], lower: i32, upper: i32, expected: &[[i32; 2]]) {
        check_some(&SOLUTIONS, nums, lower, upper, expected);
    }

    /// Rešenja koja ne obilaze svaku vrednost: za opseg od milijardi.
    fn check_fast(nums: &[i32], lower: i32, upper: i32, expected: &[[i32; 2]]) {
        check_some(&SOLUTIONS[1..], nums, lower, upper, expected);
    }

    fn check_some(
        solvers: &[(&str, Solver)],
        nums: &[i32],
        lower: i32,
        upper: i32,
        expected: &[[i32; 2]],
    ) {
        let expected: Vec<Vec<i32>> = expected.iter().map(|r| r.to_vec()).collect();
        for &(name, solve) in solvers {
            let got = solve(nums.to_vec(), lower, upper);
            assert_eq!(got, expected, "{name}: {nums:?} [{lower}, {upper}]");
        }
    }

    /// Nezavisan odgovor: obiđi sve vrednosti i skupljaj one kojih nema.
    fn slow(nums: &[i32], lower: i32, upper: i32) -> Vec<Vec<i32>> {
        let mut out: Vec<Vec<i32>> = Vec::new();
        for x in lower..=upper {
            if nums.contains(&x) {
                continue;
            }
            match out.last_mut() {
                Some(last) if last[1] + 1 == x => last[1] = x,
                _ => out.push(vec![x, x]),
            }
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[0, 1, 3, 50, 75],
            0,
            99,
            &[[2, 2], [4, 49], [51, 74], [76, 99]],
        );
        check(&[-1], -1, -1, &[]);
    }

    #[test]
    fn empty_nums_and_single_value() {
        check(&[], 1, 1, &[[1, 1]]);
        check(&[], -3, 7, &[[-3, 7]]);
        check(&[5], 5, 5, &[]);
        check(&[5], 4, 6, &[[4, 4], [6, 6]]);
    }

    #[test]
    fn edges_and_full_range() {
        check(&[1, 2, 3, 4], 1, 4, &[]);
        check(&[2, 3], 1, 4, &[[1, 1], [4, 4]]);
        check(&[1, 4], 1, 4, &[[2, 3]]);
    }

    /// Obilazak svake vrednosti bi ovde trajao minutima, pa se proverava
    /// samo uz krajeve opsega.
    #[test]
    fn limits() {
        let (lo, hi) = (-1_000_000_000, 1_000_000_000);
        check_fast(&[], lo, hi, &[[lo, hi]]);
        check_fast(&[lo, hi], lo, hi, &[[lo + 1, hi - 1]]);
        check_fast(&[0], lo, hi, &[[lo, -1], [1, hi]]);
        check(
            &[hi - 3, hi],
            hi - 5,
            hi,
            &[[hi - 5, hi - 4], [hi - 2, hi - 1]],
        );
        check(
            &[lo, lo + 2],
            lo,
            lo + 3,
            &[[lo + 1, lo + 1], [lo + 3, lo + 3]],
        );
        // Izvan uslova zadatka, ali ne sme da se prelije.
        check_fast(&[], i32::MIN, i32::MAX, &[[i32::MIN, i32::MAX]]);
        let ends = [i32::MIN, i32::MAX];
        check_fast(&ends, i32::MIN, i32::MAX, &[[i32::MIN + 1, i32::MAX - 1]]);
        check(
            &[i32::MAX],
            i32::MAX - 2,
            i32::MAX,
            &[[i32::MAX - 2, i32::MAX - 1]],
        );
        check(&[], i32::MAX - 1, i32::MAX, &[[i32::MAX - 1, i32::MAX]]);
    }

    #[test]
    fn hundred_numbers() {
        let nums: Vec<i32> = (0..100).map(|k| k * 3).collect();
        let expected: Vec<[i32; 2]> = (0..99).map(|k| [3 * k + 1, 3 * k + 2]).collect();
        check(&nums, 0, 297, &expected);
        let full: Vec<i32> = (-50..50).collect();
        check(&full, -50, 49, &[]);
    }

    #[test]
    fn random_against_every_value() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |m: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % m
        };
        for _ in 0..3_000 {
            let lower = next(41) as i32 - 20;
            let upper = lower + next(40) as i32;
            let keep = next(4) + 1;
            let nums: Vec<i32> = (lower..=upper).filter(|_| next(5) < keep).collect();
            let expected = slow(&nums, lower, upper);
            for (name, solve) in SOLUTIONS {
                let got = solve(nums.clone(), lower, upper);
                assert_eq!(got, expected, "{name}: {nums:?} [{lower}, {upper}]");
            }
        }
    }
}
