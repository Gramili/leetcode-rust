//! LeetCode 189: Rotate Array.
//! https://leetcode.com/problems/rotate-array/
//!
//! Pomeri niz za k mesta udesno: ono što ispadne na kraju vraća se na
//! početak. Menja se sam niz; k sme da bude veće od dužine.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod block_swap;
pub mod cycles;
pub mod library;
pub mod tail_aside;
pub mod three_reversals;

pub type Solver = fn(&mut Vec<i32>, i32);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("tail_aside", tail_aside::rotate),
    ("cycles", cycles::rotate),
    ("three_reversals", three_reversals::rotate),
    ("block_swap", block_swap::rotate),
    ("library", library::rotate),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor po opisu zadatka: element sa mesta i ide na (i + k) mod n.
    fn check(nums: &[i32], k: i32) {
        let n = nums.len();
        let mut expected = vec![0; n];
        for (i, &x) in nums.iter().enumerate() {
            expected[(i + k as usize) % n] = x;
        }
        for (name, solve) in SOLUTIONS {
            let mut got = nums.to_vec();
            solve(&mut got, k);
            assert!(got == expected, "{name}: n = {n}, k = {k}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let mut a = vec![1, 2, 3, 4, 5, 6, 7];
            solve(&mut a, 3);
            assert_eq!(a, [5, 6, 7, 1, 2, 3, 4], "{name}");
            let mut b = vec![-1, -100, 3, 99];
            solve(&mut b, 2);
            assert_eq!(b, [3, 99, -1, -100], "{name}");
        }
    }

    #[test]
    fn k_beyond_the_length() {
        check(&[1], 0);
        check(&[1], 100_000);
        check(&[1, 2], 3);
        check(&[1, 2, 3], 3);
        check(&[1, 2, 3], 100_000);
    }

    /// Svako n do 130 i svako k do 2n + 1: svi odnosi delova, i obe
    /// strane granice na kojoj biblioteka menja postupak (64 broja).
    #[test]
    fn every_length_and_shift() {
        for n in 1..=130 {
            let nums: Vec<i32> = (0..n).collect();
            for k in 0..=2 * n + 1 {
                check(&nums, k);
            }
        }
    }

    #[test]
    fn largest_inputs() {
        let nums: Vec<i32> = (0..100_000).map(|i| i32::MAX - i * 20_000).collect();
        for k in [0, 1, 2, 33_333, 49_999, 50_000, 75_000, 99_999, 100_000] {
            check(&nums, k);
        }
        // prost broj: ceo niz je jedan krug
        let prime: Vec<i32> = (0..99_991).collect();
        for k in [1, 64, 65, 12_345, 99_990, 99_992] {
            check(&prime, k);
        }
    }
}
