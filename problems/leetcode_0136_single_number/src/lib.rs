//! LeetCode 136: Single Number.
//! https://leetcode.com/problems/single-number/
//!
//! Svaki broj u nizu se javlja tačno dvaput, osim jednog koji se javlja
//! jednom. Vrati njega, u linearnom vremenu i sa stalnom dodatnom memorijom.

pub mod brute_force;
pub mod hash_set;
pub mod sorting;
pub mod xor;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::single_number),
    ("sorting", sorting::single_number),
    ("hash_set", hash_set::single_number),
    ("xor", xor::single_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Jednostavan generator, da testovi ne zavise od paketa sa strane.
    fn rng(seed: u64) -> impl FnMut(u64) -> u64 {
        let mut state = seed | 1;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        }
    }

    /// Niz od `pairs` parova i jednog usamljenog, izmešan.
    fn shuffled(pairs: usize, range: i32, seed: u64) -> (Vec<i32>, i32) {
        let mut next = rng(seed);
        let mut pick = || next(2 * range as u64 + 1) as i32 - range;
        let mut seen = std::collections::HashSet::new();
        let single = pick();
        seen.insert(single);
        let mut nums = vec![single];
        while nums.len() < 2 * pairs + 1 {
            let x = pick();
            if seen.insert(x) {
                nums.extend([x, x]);
            }
        }
        for i in (1..nums.len()).rev() {
            nums.swap(i, next(i as u64 + 1) as usize);
        }
        (nums, single)
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 2, 1], 1);
        check(&[4, 1, 2, 1, 2], 4);
        check(&[1], 1);
    }

    #[test]
    fn single_at_each_end() {
        check(&[7, 3, 3], 7);
        check(&[3, 3, 7], 7);
        check(&[3, 7, 3], 7);
    }

    #[test]
    fn zero_and_negative() {
        // Nula je i početna vrednost za XOR, pa je zamka ako je ona tražena.
        check(&[0, 5, 5], 0);
        check(&[-1, -1, -2], -2);
        check(&[-30_000, 30_000, 30_000], -30_000);
        check(&[1, -1, 1], -1);
    }

    #[test]
    fn largest_input() {
        for (name, solve) in SOLUTIONS {
            if name == "brute_force" {
                continue;
            }
            let (nums, single) = shuffled(15_000, 30_000, 7);
            assert_eq!(nums.len(), 30_001);
            assert_eq!(solve(nums), single, "{name}");
        }
    }

    #[test]
    fn random_inputs_agree() {
        for seed in 1..300 {
            let (nums, single) = shuffled(seed as usize % 40, 50, seed);
            check(&nums, single);
        }
    }
}
