//! LeetCode 137: Single Number II.
//! https://leetcode.com/problems/single-number-ii/
//!
//! Svaki broj u nizu se javlja tačno triput, osim jednog koji se javlja
//! jednom. Vrati njega, u linearnom vremenu i sa stalnom dodatnom memorijom.

pub mod bit_count;
pub mod hash_map;
pub mod sorting;
pub mod two_bits;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("hash_map", hash_map::single_number),
    ("sorting", sorting::single_number),
    ("bit_count", bit_count::single_number),
    ("two_bits", two_bits::single_number),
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
    fn rng(seed: u64) -> impl FnMut() -> u64 {
        let mut state = seed | 1;
        move || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state
        }
    }

    /// Niz od `triples` trojki i jednog usamljenog, izmešan. Vrednosti su
    /// iz celog opsega i32 kad je `range` nula, inače iz [-range, range].
    fn shuffled(triples: usize, range: i64, seed: u64) -> (Vec<i32>, i32) {
        let mut next = rng(seed);
        let mut pick = || {
            let r = next();
            if range == 0 {
                r as i32
            } else {
                (r % (2 * range as u64 + 1)) as i64 as i32 - range as i32
            }
        };
        let mut seen = std::collections::HashSet::new();
        let single = pick();
        seen.insert(single);
        let mut nums = vec![single];
        while nums.len() < 3 * triples + 1 {
            let x = pick();
            if seen.insert(x) {
                nums.extend([x, x, x]);
            }
        }
        for i in (1..nums.len()).rev() {
            nums.swap(i, (next() % (i as u64 + 1)) as usize);
        }
        (nums, single)
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 2, 3, 2], 3);
        check(&[0, 1, 0, 1, 0, 1, 99], 99);
    }

    #[test]
    fn one_number() {
        check(&[5], 5);
        check(&[0], 0);
    }

    #[test]
    fn single_at_each_end() {
        check(&[7, 3, 3, 3], 7);
        check(&[3, 3, 3, 7], 7);
        check(&[3, 3, 7, 3], 7);
    }

    #[test]
    fn extremes_and_sign() {
        // Najviši bit je znak: rezultat mora da ga dobije nazad.
        check(&[i32::MIN, 1, 1, 1], i32::MIN);
        check(&[i32::MAX, i32::MIN, i32::MIN, i32::MIN], i32::MAX);
        check(&[-1, -1, -1, -2], -2);
        check(&[-2, 0, 0, 0], -2);
        check(&[0, -1, -1, -1], 0);
    }

    #[test]
    fn largest_input() {
        // Zadatak dozvoljava do 30.000 brojeva; 30.001 = 3 · 10.000 + 1.
        let (nums, single) = shuffled(10_000, 0, 11);
        check(&nums, single);
    }

    #[test]
    fn random_inputs_agree() {
        for seed in 1..300 {
            let range = if seed % 3 == 0 { 0 } else { 20 };
            let (nums, single) = shuffled(seed as usize % 30, range, seed);
            check(&nums, single);
        }
    }
}
