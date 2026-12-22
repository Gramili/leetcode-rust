//! LeetCode 35: Search Insert Position.
//! https://leetcode.com/problems/search-insert-position/
//!
//! U rastućem nizu različitih brojeva nađi mesto broja `target`. Ako ga
//! nema, vrati mesto na kom bi stajao. Zadatak traži O(log n).

pub mod branchless;
pub mod classic;
pub mod interpolation;
pub mod linear_scan;

pub type Solver = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_scan", linear_scan::search_insert),
    ("classic", classic::search_insert),
    ("interpolation", interpolation::search_insert),
    ("branchless", branchless::search_insert),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, traži se {target}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3, 5, 6], 5, 2);
        check(&[1, 3, 5, 6], 2, 1);
        check(&[1, 3, 5, 6], 7, 4);
    }

    #[test]
    fn single_number() {
        check(&[4], 3, 0);
        check(&[4], 4, 0);
        check(&[4], 5, 1);
    }

    /// Za svaku dužinu svaki broj, i svako mesto između brojeva.
    #[test]
    fn every_length_and_gap() {
        for n in 1..=40 {
            let nums: Vec<i32> = (0..n).map(|i| 2 * i).collect();
            for target in -1..=2 * n {
                check(&nums, target, (target + 1) / 2);
            }
        }
    }

    /// Procena mesta računa razlike, a one ovde ne staju u i32.
    #[test]
    fn extreme_values() {
        let nums = [i32::MIN, -5, 0, 7, i32::MAX];
        check(&nums, i32::MIN, 0);
        check(&nums, i32::MIN + 1, 1);
        check(&nums, 6, 3);
        check(&nums, i32::MAX - 1, 4);
        check(&nums, i32::MAX, 4);
    }

    /// Brojevi gusto na početku i jedan daleko: procena stalno promašuje.
    #[test]
    fn uneven_values() {
        let mut nums: Vec<i32> = (0..200).collect();
        nums.push(1_000_000_000);
        for target in -1..=201 {
            check(&nums, target, target.clamp(0, 200));
        }
    }

    #[test]
    fn random_against_partition_point() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..5_000 {
            let mut nums: Vec<i32> = (0..1 + next(60)).map(|_| next(300) as i32 - 150).collect();
            nums.sort_unstable();
            nums.dedup();
            let target = next(310) as i32 - 155;
            // Metoda iz biblioteke kao nezavisna provera.
            let expected = nums.partition_point(|&x| x < target);
            check(&nums, target, expected as i32);
        }
    }
}
