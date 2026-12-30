//! LeetCode 376: Wiggle Subsequence.
//! https://leetcode.com/problems/wiggle-subsequence/
//!
//! Dužina najdužeg podniza u kom se razlike susednih članova smenjuju po
//! znaku. Niz ima od 1 do 1.000 brojeva, svaki od 0 do 1.000.

pub mod turning_points;
pub mod two_numbers;
pub mod two_tables;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("two_tables", two_tables::wiggle_max_length),
    ("two_numbers", two_numbers::wiggle_max_length),
    ("turning_points", turning_points::wiggle_max_length),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: prođe sve podnizove i za svaki proveri pravilo.
    fn reference(nums: &[i32]) -> i32 {
        let mut best = 0;
        for mask in 1u32..1 << nums.len() {
            let chosen: Vec<i32> = (0..nums.len())
                .filter(|i| mask >> i & 1 == 1)
                .map(|i| nums[i])
                .collect();
            let steps: Vec<i32> = chosen.windows(2).map(|p| (p[1] - p[0]).signum()).collect();
            let wiggles = !steps.contains(&0) && steps.windows(2).all(|p| p[0] != p[1]);
            if wiggles {
                best = best.max(chosen.len() as i32);
            }
        }
        best
    }

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec());
            if nums.len() < 40 {
                assert_eq!(got, expected, "{name}: {nums:?}");
            } else {
                assert_eq!(got, expected, "{name}, n = {}", nums.len());
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 7, 4, 9, 2, 5], 6);
        check(&[1, 17, 5, 10, 13, 15, 10, 5, 16, 8], 7);
        check(&[1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
    }

    #[test]
    fn edge_cases() {
        check(&[0], 1);
        check(&[5, 5], 1);
        check(&[5, 5, 5, 5], 1);
        check(&[1, 2], 2);
        check(&[2, 1], 2);
        // Ravan deo na početku, na padini, na vrhu i na kraju.
        check(&[3, 3, 5], 2);
        check(&[1, 4, 4, 6], 2);
        check(&[1, 6, 6, 2], 3);
        check(&[1, 6, 2, 2], 3);
        check(&[0, 1000, 0, 1000], 4);
    }

    /// Svi nizovi do 6 članova sa vrednostima 0 do 3.
    #[test]
    fn all_short() {
        for n in 1..=6u32 {
            for code in 0..4u32.pow(n) {
                let nums: Vec<i32> = (0..n).map(|i| (code >> (2 * i) & 3) as i32).collect();
                check(&nums, reference(&nums));
            }
        }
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
        for round in 0..1_500 {
            let top = [2, 5, 1_001][round % 3];
            let nums: Vec<i32> = (0..1 + below(10)).map(|_| below(top) as i32).collect();
            check(&nums, reference(&nums));
        }
        // Dugi nizovi, preko granice podskupova: rešenja jedno prema drugom.
        for round in 0..40 {
            let top = [2, 5, 1_001][round % 3];
            let nums: Vec<i32> = (0..1 + below(1_000)).map(|_| below(top) as i32).collect();
            check(&nums, two_tables::wiggle_max_length(nums.clone()));
        }
    }

    #[test]
    fn largest() {
        let zigzag: Vec<i32> = (0..1_000).map(|i| i % 2 * 1_000).collect();
        check(&zigzag, 1_000);
        let rising: Vec<i32> = (0..1_000).collect();
        check(&rising, 2);
        let falling: Vec<i32> = (0..1_000).rev().collect();
        check(&falling, 2);
        check(&vec![1_000; 1_000], 1);
        // Svaka vrednost dvaput: ravni delovi ne smeju ništa da promene.
        let doubled: Vec<i32> = (0..1_000).map(|i| i / 2 % 2 * 1_000).collect();
        check(&doubled, 500);
    }
}
