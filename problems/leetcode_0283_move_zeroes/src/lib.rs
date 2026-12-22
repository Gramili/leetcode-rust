//! LeetCode 283: Move Zeroes.
//! https://leetcode.com/problems/move-zeroes/
//!
//! Sve nule premesti na kraj niza, a ostalim brojevima sačuvaj redosled.
//! Radi se u istom nizu, bez kopije. Niz ima od 1 do 10^4 brojeva, i svaki
//! je bilo koji `i32`.

// LeetCode-ov potpis je `&mut Vec<i32>`, iako bi svuda bio dovoljan isečak.
#![allow(clippy::ptr_arg)]

pub mod extra_copy;
pub mod remove_push;
pub mod swap;
pub mod write_fill;

pub type Solution = fn(&mut Vec<i32>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("remove_push", remove_push::move_zeroes),
    ("extra_copy", extra_copy::move_zeroes),
    ("write_fill", write_fill::move_zeroes),
    ("swap", swap::move_zeroes),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor: stabilno uređivanje po pitanju „da li je nula“.
    fn expected(nums: &[i32]) -> Vec<i32> {
        let mut sorted = nums.to_vec();
        sorted.sort_by_key(|&x| x == 0);
        sorted
    }

    fn check(nums: &[i32]) {
        let answer = expected(nums);
        for (name, solve) in SOLUTIONS {
            let mut moved = nums.to_vec();
            solve(&mut moved);
            assert_eq!(moved, answer, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        assert_eq!(expected(&[0, 1, 0, 3, 12]), [1, 3, 12, 0, 0]);
        check(&[0, 1, 0, 3, 12]);
        check(&[0]);
    }

    #[test]
    fn borders() {
        check(&[]);
        check(&[5]);
        check(&[0, 0, 0]);
        check(&[1, 2, 3]);
        check(&[1, 2, 0]);
        check(&[0, 1, 2]);
        check(&[i32::MIN, 0, i32::MAX, 0, -1]);
    }

    /// Svaki raspored nula do dužine 12; ostali brojevi su različiti, pa se
    /// vidi i kad se redosled pokvari.
    #[test]
    fn every_pattern() {
        for n in 0..=12 {
            for mask in 0..1_u32 << n {
                let keep = |i: i32| if mask >> i & 1 == 1 { i + 1 } else { 0 };
                check(&(0..n).map(keep).collect::<Vec<_>>());
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for round in 0..3_000 {
            let zeros = state % 101;
            let nums: Vec<i32> = (0..round % 90)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    if (state >> 40) % 100 < zeros {
                        0
                    } else {
                        (state >> 8) as i32
                    }
                })
                .collect();
            check(&nums);
        }
    }

    #[test]
    fn longest() {
        let n = 10_000;
        check(&(0..n).map(|i| i % 2 * i).collect::<Vec<_>>());
        check(&(0..n).map(|i| (i - 5_000).max(0)).collect::<Vec<_>>());
        check(&(0..n).map(|i| (5_000 - i).max(0)).collect::<Vec<_>>());
        check(&vec![0; n as usize]);
        check(&vec![7; n as usize]);
    }
}
