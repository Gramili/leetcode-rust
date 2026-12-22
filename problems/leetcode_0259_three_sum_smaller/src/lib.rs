//! LeetCode 259: 3Sum Smaller.
//! https://leetcode.com/problems/3sum-smaller/
//!
//! Prebroj izbore tri različita mesta i < j < k za koje je zbir brojeva
//! strogo manji od `target`. Niz ima od 0 do 3.500 brojeva, a brojevi i cilj
//! su od -100 do 100.

pub mod binary_search;
pub mod brute_force;
pub mod grouped_values;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::three_sum_smaller),
    ("binary_search", binary_search::three_sum_smaller),
    ("two_pointers", two_pointers::three_sum_smaller),
    ("grouped_values", grouped_values::three_sum_smaller),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, {target}");
        }
    }

    /// Jednostavan generator, da testovi ne zavise od paketa sa strane.
    fn rng(seed: u64) -> impl FnMut(u64) -> u64 {
        let mut state = seed | 1;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        }
    }

    /// Uzor koji ne sortira i ne prati mesta: koliko načina da se izabere
    /// 0, 1, 2 ili 3 broja sa datim zbirom, dodajući broj po broj.
    fn by_sums(nums: &[i32], target: i32) -> i64 {
        const ZERO: i32 = 300;
        let mut ways = vec![[0_i64; 601]; 4];
        ways[0][ZERO as usize] = 1;
        for &x in nums {
            for picked in (0..3).rev() {
                for sum in -200..=200 {
                    let n = ways[picked][(sum + ZERO) as usize];
                    if n > 0 {
                        ways[picked + 1][(sum + x + ZERO) as usize] += n;
                    }
                }
            }
        }
        (-300..=300)
            .filter(|&sum| sum < target)
            .map(|sum| ways[3][(sum + ZERO) as usize])
            .sum()
    }

    #[test]
    fn leetcode_examples() {
        check(&[-2, 0, 1, 3], 2, 2);
        check(&[], 0, 0);
        check(&[0], 0, 0);
    }

    #[test]
    fn too_short() {
        check(&[-100, -100], 100, 0);
        check(&[1, 1, 1], 4, 1);
    }

    /// Zbir jednak cilju se ne broji.
    #[test]
    fn strictly_smaller() {
        check(&[1, 1, 1], 3, 0);
        check(&[0; 5], 0, 0);
        check(&[0; 5], 1, 10);
    }

    /// Ista vrednost na drugom mestu je drugi izbor.
    #[test]
    fn duplicates_count() {
        check(&[2, -1, 3, -1, 0, 2], 3, 10);
        check(&[1, 1, 2, 2], 6, 4);
        check(&[1, 1, 2, 2], 5, 2);
    }

    #[test]
    fn random_inputs_agree() {
        let mut below = rng(7);
        for round in 0..3_000 {
            let n = below(25) as usize;
            let top = [2, 10, 100][round % 3];
            let mut pick = || below(2 * top + 1) as i32 - top as i32;
            let nums: Vec<i32> = (0..n).map(|_| pick()).collect();
            let target = pick();
            check(&nums, target, by_sums(&nums, target) as i32);
        }
    }

    /// Najduži niz iz celog opsega. Gruba sila bi pravila sedam milijardi
    /// koraka, pa se ovde ne pušta.
    #[test]
    fn longest_input() {
        let mut below = rng(11);
        let nums: Vec<i32> = (0..3_500).map(|_| below(201) as i32 - 100).collect();
        let expected = i32::try_from(by_sums(&nums, -100)).unwrap();
        assert!(expected > 1_000_000_000);
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(nums.clone(), -100), expected, "{name}");
        }
    }

    /// Najviše jednakih brojeva čiji odgovor još staje u i32. Proizvod
    /// a(a-1)(a-2) pre deljenja sa 6 tu ne staje.
    #[test]
    fn largest_answer() {
        let n = 2_345_i64;
        let expected = n * (n - 1) * (n - 2) / 6;
        assert!(expected <= i64::from(i32::MAX));
        assert!((n + 1) * n * (n - 1) / 6 > i64::from(i32::MAX));
        assert!(n * (n - 1) * (n - 2) > i64::from(i32::MAX));
        for (name, solve) in &SOLUTIONS[1..] {
            let got = solve(vec![-100; n as usize], 100);
            assert_eq!(i64::from(got), expected, "{name}");
        }
    }
}
