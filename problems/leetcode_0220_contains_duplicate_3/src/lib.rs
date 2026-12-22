//! LeetCode 220: Contains Duplicate III.
//! https://leetcode.com/problems/contains-duplicate-iii/
//!
//! Da li postoje dva različita mesta udaljena najviše `index_diff`, čije se
//! vrednosti razlikuju najviše za `value_diff`?
//! Dužina je od 2 do 10⁵, vrednosti od −10⁹ do 10⁹, `index_diff` od 1 do
//! dužine niza, `value_diff` od 0 do 10⁹.

pub mod brute_force;
pub mod buckets;
pub mod ordered_window;

pub type Solution = fn(Vec<i32>, i32, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::contains_nearby_almost_duplicate),
    (
        "ordered_window",
        ordered_window::contains_nearby_almost_duplicate,
    ),
    ("buckets", buckets::contains_nearby_almost_duplicate),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], k: i32, t: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(nums.to_vec(), k, t),
                expected,
                "{name}: {nums:?}, k {k}, t {t}"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 1], 3, 0, true);
        check(&[1, 5, 9, 1, 5, 9], 2, 3, false);
    }

    #[test]
    fn edges() {
        check(&[1, 1], 1, 0, true);
        check(&[1, 2], 1, 0, false);
        // Oko nule: kad bi se zaokruživalo ka nuli, −3 i 3 bi bili u istoj
        // kanti širine 4.
        check(&[3, -3], 1, 3, false);
        check(&[-1, 1], 1, 1, false);
        check(&[-1, 1], 1, 2, true);
        // Na samoj granici kante, a razlika je 1.
        check(&[3, 4], 1, 3, true);
        check(&[-4, -5], 1, 3, true);
        // Vrednosti blizu, mesta predaleko.
        check(&[10, 50, 90, 10], 2, 5, false);
        check(&[10, 50, 90, 10], 3, 5, true);
    }

    #[test]
    fn largest_values() {
        const TOP: i32 = 1_000_000_000;
        check(&[-TOP, TOP], 1, TOP, false);
        check(&[-TOP, 0, TOP], 2, TOP, true);
        check(&[-TOP, 1, TOP], 2, TOP - 1, true);
        check(&[-TOP, 0, TOP], 2, TOP - 1, false);
        // Preko granica zadatka: razlika više ne staje u i32.
        check(&[i32::MIN, i32::MAX], 1, i32::MAX - 1, false);
    }

    /// Promena bez koje kante greše: obično deljenje umesto `div_euclid`.
    /// Stranica koristi baš ove brojeve.
    #[test]
    fn truncating_division_merges_two_buckets() {
        assert_eq!(-3 / 4, 3 / 4);
        assert_ne!((-3_i32).div_euclid(4), 3_i32.div_euclid(4));
    }

    #[test]
    fn longest_input() {
        // Razmak susednih vrednosti je 20.000, a redosled izmešan množenjem.
        let nums: Vec<i32> = (0..100_000i64)
            .map(|i| ((i * 38_197 % 100_000) * 20_000 - 1_000_000_000) as i32)
            .collect();
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert!(!solve(nums.clone(), 100_000, 19_999), "{name}");
                assert!(solve(nums.clone(), 100_000, 20_000), "{name}");
            }
        }
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..10_000 {
            let n = 2 + next(12);
            let span = 1 + next(200);
            let nums: Vec<i32> = (0..n)
                .map(|_| next(span) as i32 - span as i32 / 2)
                .collect();
            let (k, t) = (1 + next(n), next(12));
            let expected = (0..n)
                .any(|i| (i + 1..n).any(|j| j - i <= k && (nums[i] - nums[j]).abs() <= t as i32));
            check(&nums, k as i32, t as i32, expected);
        }
    }
}
