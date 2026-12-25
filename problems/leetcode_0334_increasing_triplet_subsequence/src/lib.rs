//! LeetCode 334: Increasing Triplet Subsequence.
//! https://leetcode.com/problems/increasing-triplet-subsequence/
//!
//! Ima li mesta i < j < k za koja je nums[i] < nums[j] < nums[k]? Niz ima
//! od 1 do 5 * 10^5 brojeva, bilo kojih iz i32. Dodatno pitanje: može li u
//! O(n) vremena i O(1) memorije?

pub mod every_middle;
pub mod largest_after;
pub mod two_bounds;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_middle", every_middle::increasing_triplet),
    ("largest_after", largest_after::increasing_triplet),
    ("two_bounds", two_bounds::increasing_triplet),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor: sve trojke mesta.
    fn expected(nums: &[i32]) -> bool {
        let n = nums.len();
        (0..n)
            .any(|i| (i + 1..n).any(|j| (j + 1..n).any(|k| nums[i] < nums[j] && nums[j] < nums[k])))
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5], true);
        check(&[5, 4, 3, 2, 1], false);
        check(&[2, 1, 5, 0, 4, 6], true);
    }

    #[test]
    fn borders() {
        check(&[1], false);
        check(&[1, 2], false);
        check(&[1, 2, 3], true);
        check(&[1, 1, 1, 1], false);
        check(&[1, 1, 2, 2, 1, 2], false);
        check(&[1, 2, 1, 3], true);
        // krajnje vrednosti tipa ne smeju da se pomešaju sa „još ništa“
        check(&[i32::MIN, 0, i32::MAX], true);
        check(&[i32::MAX, i32::MAX, i32::MAX], false);
        check(&[i32::MIN, i32::MIN, i32::MAX], false);
        check(&[i32::MIN, i32::MAX, i32::MAX], false);
        check(&[i32::MIN, i32::MAX - 1, i32::MAX], true);
        // početni primer: najmanji broj dolazi posle sredine trojke
        check(&[6, 9, 3, 7, 1, 8, 2], true);
        check(&[6, 9, 3, 7, 1, 5, 2], false);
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
        let mut yes = 0;
        for _ in 0..30_000 {
            let n = 1 + below(8) as usize;
            let top = 1 + below(9);
            let nums: Vec<i32> = (0..n).map(|_| below(2 * top) as i32 - top as i32).collect();
            let answer = expected(&nums);
            yes += u32::from(answer);
            check(&nums, answer);
        }
        // oba odgovora moraju da budu česta
        assert!((5_000..25_000).contains(&yes), "{yes}");
    }

    /// Najduži niz: dva opadajuća isprepletana, pa jedan broj na kraju.
    #[test]
    fn largest() {
        let mut nums: Vec<i32> = (0..500_000)
            .map(|i| if i % 3 == 0 { -i } else { 1_000_000 - i })
            .collect();
        for solve in [
            largest_after::increasing_triplet,
            two_bounds::increasing_triplet,
        ] {
            assert!(!solve(nums.clone()));
            assert!(!solve(vec![7; 500_000]));
        }
        nums[499_999] = 900_000;
        assert!(largest_after::increasing_triplet(nums.clone()));
        assert!(two_bounds::increasing_triplet(nums));
        // gruba sila na dužini koju stiže
        let falling: Vec<i32> = (0..5_000).rev().collect();
        check(&falling, false);
        check(&[falling, vec![7, 8]].concat(), true);
    }
}
