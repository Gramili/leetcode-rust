//! LeetCode 164: Maximum Gap. https://leetcode.com/problems/maximum-gap/
//!
//! Dat je neuređen niz nenegativnih celih brojeva. Vrati najveću razliku
//! između dva susedna broja kad bi niz bio uređen, ili 0 ako brojeva ima
//! manje od dva. Traži se vreme i memorija O(n).

pub mod buckets;
pub mod radix_sort;
pub mod sort_scan;
pub mod successor;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("successor", successor::maximum_gap),
    ("sort_scan", sort_scan::maximum_gap),
    ("radix_sort", radix_sort::maximum_gap),
    ("buckets", buckets::maximum_gap),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Rešenja bez kvadratnog vremena, za najveće ulaze.
    fn check_fast(nums: &[i32], expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: n = {}", nums.len());
        }
    }

    /// Nezavisan odgovor: obično sortiranje, pa susedi.
    fn slow(nums: &[i32]) -> i32 {
        let mut s = nums.to_vec();
        s.sort();
        s.windows(2).map(|w| w[1] - w[0]).max().unwrap_or(0)
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 6, 9, 1], 3);
        check(&[10], 0);
    }

    #[test]
    fn small_and_equal() {
        check(&[1, 1], 0);
        check(&[5, 5, 5, 5], 0);
        check(&[1, 10], 9);
        check(&[10, 1], 9);
        check(&[1, 1, 1, 9], 8);
        check(&[0, 1_000_000_000], 1_000_000_000);
    }

    /// Najveći razmak je baš na granici dve kante, ili su svi razmaci isti.
    #[test]
    fn even_spacing_and_bucket_edges() {
        let even: Vec<i32> = (0..50).map(|k| k * 7).collect();
        check(&even, 7);
        check(&[1, 3, 5, 7, 9, 100], 91);
        check(&[0, 99, 100], 99);
        check(&[0, 1, 100], 99);
        check(&[2, 2, 2, 3, 3, 1_000_000_000], 999_999_997);
    }

    #[test]
    fn largest_inputs() {
        let mut nums: Vec<i32> = (0..100_000)
            .map(|k| (k * 7_919) % 100_000 * 10_000)
            .collect();
        check_fast(&nums, 10_000);
        // Najveći broj odskače, a jedan iz sredine nedostaje.
        let top = nums.iter().position(|&x| x == 999_990_000).unwrap();
        nums[top] = 1_000_000_000;
        let mid = nums.iter().position(|&x| x == 500_000_000).unwrap();
        nums[mid] = 0;
        check_fast(&nums, 20_000);
        let same = vec![1_000_000_000; 100_000];
        check_fast(&same, 0);
    }

    #[test]
    fn random_against_sort() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |m: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % m
        };
        for round in 0..3_000 {
            let n = 1 + next(60) as usize;
            let span = [3, 50, 1_000, 1_000_000_001][round % 4];
            let nums: Vec<i32> = (0..n).map(|_| next(span) as i32).collect();
            check(&nums, slow(&nums));
        }
        for _ in 0..20 {
            let n = 1_000 + next(5_000) as usize;
            let nums: Vec<i32> = (0..n).map(|_| next(1_000_000_001) as i32).collect();
            check_fast(&nums, slow(&nums));
        }
    }
}
