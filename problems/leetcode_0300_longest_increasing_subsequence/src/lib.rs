//! LeetCode 300: Longest Increasing Subsequence.
//! https://leetcode.com/problems/longest-increasing-subsequence/
//!
//! Dužina najdužeg strogo rastućeg podniza. Podniz sme da preskače članove,
//! ali ne i da im menja redosled. Niz ima od 1 do 2.500 brojeva, svaki od
//! -10^4 do 10^4. Dodatno pitanje: može li u O(n log n)?

pub mod best_ending_here;
pub mod tails;
pub mod take_or_skip;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("take_or_skip", take_or_skip::length_of_lis),
    ("best_ending_here", best_ending_here::length_of_lis),
    ("tails", tails::length_of_lis),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor: svaki izbor mesta, pa provera da li raste.
    fn expected(nums: &[i32]) -> i32 {
        (0..1_u32 << nums.len())
            .filter(|bits| {
                let mut chosen = (0..nums.len()).filter(|i| bits >> i & 1 == 1);
                let mut last = i32::MIN;
                chosen.all(|i| std::mem::replace(&mut last, nums[i]) < nums[i])
            })
            .map(u32::count_ones)
            .max()
            .unwrap() as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[10, 9, 2, 5, 3, 7, 101, 18], 4);
        check(&[0, 1, 0, 3, 2, 3], 4);
        check(&[7, 7, 7, 7, 7, 7, 7], 1);
    }

    #[test]
    fn borders() {
        check(&[5], 1);
        check(&[1, 2], 2);
        check(&[2, 1], 1);
        check(&[-10_000, 10_000], 2);
        check(&[1, 2, 3, 4, 5], 5);
        check(&[5, 4, 3, 2, 1], 1);
        // najduži se ne završava na kraju, a repovi na kraju nisu podniz
        check(&[4, 5, 6, 1, 2], 3);
        check(&[4, 10, 4, 3, 8, 9], 3);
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
        for _ in 0..3_000 {
            let n = 1 + below(11) as usize;
            let top = 1 + below(15);
            let nums: Vec<i32> = (0..n).map(|_| below(2 * top) as i32 - top as i32).collect();
            check(&nums, expected(&nums));
        }
        // duži nizovi: dva brza rešenja jedno protiv drugog
        for _ in 0..200 {
            let n = 1 + below(600) as usize;
            let top = 1 + below(10_000);
            let nums: Vec<i32> = (0..n).map(|_| below(2 * top) as i32 - top as i32).collect();
            let slow = best_ending_here::length_of_lis(nums.clone());
            assert_eq!(tails::length_of_lis(nums.clone()), slow, "{nums:?}");
        }
    }

    #[test]
    fn largest() {
        let up: Vec<i32> = (0..2_500).map(|i| i * 8 - 10_000).collect();
        let down: Vec<i32> = up.iter().rev().copied().collect();
        // blokovi po 50: opadajući unutra, rastući između
        let saw: Vec<i32> = (0..2_500).map(|i| i / 50 * 100 - i % 50).collect();
        for solve in [best_ending_here::length_of_lis, tails::length_of_lis] {
            assert_eq!(solve(up.clone()), 2_500);
            assert_eq!(solve(down.clone()), 1);
            assert_eq!(solve(saw.clone()), 50);
            assert_eq!(solve(vec![10_000; 2_500]), 1);
        }
    }
}
