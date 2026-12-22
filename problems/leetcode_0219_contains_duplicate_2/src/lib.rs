//! LeetCode 219: Contains Duplicate II.
//! https://leetcode.com/problems/contains-duplicate-ii/
//!
//! Da li postoje dva različita mesta sa istom vrednošću, udaljena najviše k?
//! Dužina je od 1 do 10⁵, vrednosti od −10⁹ do 10⁹, k od 0 do 10⁵.

pub mod brute_force;
pub mod last_index;
pub mod sort_pairs;
pub mod window_set;

pub type Solution = fn(Vec<i32>, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::contains_nearby_duplicate),
    ("sort_pairs", sort_pairs::contains_nearby_duplicate),
    ("last_index", last_index::contains_nearby_duplicate),
    ("window_set", window_set::contains_nearby_duplicate),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], k: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec(), k), expected, "{name}: {nums:?}, k {k}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 1], 3, true);
        check(&[1, 0, 1, 1], 1, true);
        check(&[1, 2, 3, 1, 2, 3], 2, false);
    }

    #[test]
    fn edges() {
        check(&[7], 100_000, false);
        // k = 0 traži isto mesto dva puta, a to nije dozvoljeno.
        check(&[7, 7, 7], 0, false);
        check(&[7, 7], 1, true);
        // Razdaljina tačno k i za jedan veća.
        check(&[4, 1, 2, 4], 3, true);
        check(&[4, 1, 2, 4], 2, false);
        // Prvo pojavljivanje je predaleko, a poslednje nije.
        check(&[5, 1, 2, 5, 3, 5], 2, true);
        check(&[-5, 5, -5], 1, false);
        check(&[-5, 5, -5], 2, true);
        check(&[i32::MIN, i32::MAX, i32::MIN], 2, true);
    }

    #[test]
    fn longest_input() {
        // Svaka vrednost se vraća posle tačno 50.000 mesta.
        let nums: Vec<i32> = (0..100_000).map(|i| i % 50_000 * 20_000 - 1).collect();
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert!(!solve(nums.clone(), 49_999), "{name}");
                assert!(solve(nums.clone(), 50_000), "{name}");
                assert!(solve(nums.clone(), 100_000), "{name}");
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
        for _ in 0..5_000 {
            let n = 1 + next(14);
            let span = 1 + next(30);
            let nums: Vec<i32> = (0..n)
                .map(|_| next(span) as i32 - span as i32 / 2)
                .collect();
            let k = next(16);
            let expected = (0..n).any(|i| (i + 1..n).any(|j| nums[i] == nums[j] && j - i <= k));
            check(&nums, k as i32, expected);
        }
    }
}
