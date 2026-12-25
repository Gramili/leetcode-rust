//! LeetCode 325: Maximum Size Subarray Sum Equals k (premium).
//! https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/
//!
//! Vrati dužinu najdužeg neprekidnog dela niza čiji je zbir tačno k, ili 0
//! ako takvog nema. Niz ima od 1 do 2 · 10^5 brojeva, svaki od -10^4 do
//! 10^4, a k je od -10^9 do 10^9.

pub mod brute_force;
pub mod first_seen;
pub mod open_addressing;
pub mod sorted_sums;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::max_sub_array_len),
    ("sorted_sums", sorted_sums::max_sub_array_len),
    ("first_seen", first_seen::max_sub_array_len),
    ("open_addressing", open_addressing::max_sub_array_len),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec(), k), expected, "{name}: {nums:?}, {k}");
        }
    }

    /// Uzor drugim putem: od najduže dužine naniže, svaki prozor.
    fn expected(nums: &[i32], k: i32) -> i32 {
        let k = i64::from(k);
        let sum = |part: &[i32]| part.iter().map(|&x| i64::from(x)).sum::<i64>();
        (1..=nums.len())
            .rev()
            .find(|&n| nums.windows(n).any(|part| sum(part) == k))
            .unwrap_or(0) as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, -1, 5, -2, 3], 3, 4);
        check(&[-2, -1, 2, 1], 1, 2);
    }

    #[test]
    fn borders() {
        check(&[], 0, 0);
        check(&[5], 5, 1);
        check(&[5], 0, 0); // prazan deo se ne računa
        check(&[0], 0, 1);
        check(&[1, 2, 3], 6, 3);
        check(&[1, 2, 3], 7, 0);
        check(&[0; 9], 0, 9);
        check(&[0; 9], 1, 0);
        // isti zbir se ponavlja: važi prvo mesto
        check(&[1, -1, 1, -1, 1], 1, 5);
        check(&[3, 0, 0, 4, 0, 0], 4, 5);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..20_000 {
            let top = [1, 3, 10, 10_000][round % 4];
            let mut pick = || below(2 * top + 1) as i32 - top as i32;
            let nums: Vec<i32> = (0..1 + round % 30).map(|_| pick()).collect();
            // čas slučajan cilj, čas zbir koji sigurno postoji
            let k = if round % 3 == 0 {
                pick()
            } else {
                nums[round % 7 % nums.len()..].iter().sum()
            };
            check(&nums, k, expected(&nums, k));
        }
    }

    /// Najduži niz i najveći zbirovi: dve milijarde staje u i32, ali zbir i
    /// razlika sa k ne staju uvek.
    #[test]
    fn longest() {
        let n = 200_000;
        let limit = 1_000_000_000;
        let cases = [
            (vec![10_000; n], limit, 100_000),
            (vec![10_000; n], -limit, 0),
            (vec![-10_000; n], limit, 0),
            (vec![-10_000; n], -limit, 100_000),
            (vec![10_000; n], 10_001, 0),
            (vec![0; n], 0, 200_000),
        ];
        for (nums, k, answer) in cases {
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(nums.clone(), k), answer, "{name}: {}, {k}", nums[0]);
            }
        }
        let mixed: Vec<i32> = (0..n as i64)
            .map(|i| (i * 7_919 % 20_001) as i32 - 10_000)
            .collect();
        for k in [0, 1, -17, 123_456] {
            let sample = sorted_sums::max_sub_array_len(mixed.clone(), k);
            for (name, solve) in &SOLUTIONS[2..] {
                assert_eq!(solve(mixed.clone(), k), sample, "{name}: {k}");
            }
        }
    }
}
