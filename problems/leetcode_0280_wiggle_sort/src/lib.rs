//! LeetCode 280: Wiggle Sort (premium).
//! https://leetcode.com/problems/wiggle-sort/
//!
//! Preuredi niz u mestu tako da bude
//! nums[0] <= nums[1] >= nums[2] <= nums[3] ... Niz ima od 1 do 5 · 10^4
//! brojeva, od 0 do 10^4. Ispravnih odgovora ima više; dovoljan je jedan.
//! Dodatno pitanje: može li u O(n)?

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod greedy_swap;
pub mod median_split;
pub mod sort_and_swap;

pub type Solution = fn(&mut Vec<i32>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("sort_and_swap", sort_and_swap::wiggle_sort),
    ("median_split", median_split::wiggle_sort),
    ("greedy_swap", greedy_swap::wiggle_sort),
];

/// Da li se niz njiše: dolina na parnom, vrh na neparnom mestu.
pub fn wiggles(nums: &[i32]) -> bool {
    nums.windows(2).enumerate().all(|(i, w)| {
        if i % 2 == 0 {
            w[0] <= w[1]
        } else {
            w[0] >= w[1]
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Odgovora ima više, pa se proverava uslov i da su brojevi ostali isti.
    fn check(nums: &[i32]) {
        let mut before = nums.to_vec();
        before.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = nums.to_vec();
            solve(&mut got);
            assert!(wiggles(&got), "{name}: {nums:?} -> {got:?}");
            got.sort_unstable();
            assert_eq!(got, before, "{name}: brojevi nisu isti");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 5, 2, 1, 6, 4]);
        check(&[6, 6, 5, 6, 3, 8]);
        // baš ovaj odgovor stoji u primeru
        let mut nums = vec![3, 5, 2, 1, 6, 4];
        greedy_swap::wiggle_sort(&mut nums);
        assert_eq!(nums, [3, 5, 1, 6, 2, 4]);
    }

    #[test]
    fn short_and_equal() {
        check(&[7]);
        check(&[1, 2]);
        check(&[2, 1]);
        check(&[0, 0]);
        check(&[4; 9]);
        check(&[1, 1, 2]);
        check(&[2, 1, 1]);
    }

    #[test]
    fn ordered() {
        for n in 1..60 {
            check(&(0..n).collect::<Vec<i32>>());
            check(&(0..n).rev().collect::<Vec<i32>>());
        }
    }

    /// Svaki niz do sedam brojeva od 0 do 3.
    #[test]
    fn every_short_array() {
        for n in 1..=7_u32 {
            for code in 0..4_u32.pow(n) {
                let digit = |i| (code / 4_u32.pow(i) % 4) as i32;
                check(&(0..n).map(digit).collect::<Vec<i32>>());
            }
        }
    }

    #[test]
    fn random_and_longest() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..5_000 {
            let (n, top) = (1 + below(40), 1 + below(30));
            check(&(0..n).map(|_| below(top) as i32).collect::<Vec<i32>>());
        }
        for top in [2, 100, 10_001] {
            check(&(0..50_000).map(|_| below(top) as i32).collect::<Vec<i32>>());
        }
    }

    /// Podela po medijani daje i više: svaka dolina je <= od svakog vrha.
    #[test]
    fn median_split_separates_all() {
        let mut nums = vec![3, 5, 2, 1, 6, 4, 9, 0, 7];
        median_split::wiggle_sort(&mut nums);
        let valleys = nums.iter().step_by(2).max();
        let peaks = nums.iter().skip(1).step_by(2).min();
        assert!(valleys <= peaks);
    }
}
