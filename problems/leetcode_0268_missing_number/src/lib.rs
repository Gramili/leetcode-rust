//! LeetCode 268: Missing Number.
//! https://leetcode.com/problems/missing-number/
//!
//! Niz ima n različitih brojeva iz opsega od 0 do n. Vrati jedini broj iz
//! tog opsega koji nije u nizu. n je od 1 do 10^4.

pub mod gauss_sum;
pub mod own_place;
pub mod seen_table;
pub mod sorting;
pub mod xor;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("sorting", sorting::missing_number),
    ("seen_table", seen_table::missing_number),
    ("own_place", own_place::missing_number),
    ("xor", xor::missing_number),
    ("gauss_sum", gauss_sum::missing_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let shown = &nums[..nums.len().min(12)];
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {shown:?}");
        }
    }

    /// Najprostiji oblik: za svaki mogući broj ceo niz.
    fn brute_force(nums: &[i32]) -> i32 {
        (0..=nums.len() as i32).find(|v| !nums.contains(v)).unwrap()
    }

    fn shuffle(nums: &mut [i32], state: &mut u64) {
        for i in (1..nums.len()).rev() {
            *state ^= *state << 13;
            *state ^= *state >> 7;
            *state ^= *state << 17;
            nums.swap(i, ((*state >> 20) % (i as u64 + 1)) as usize);
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 0, 1], 2);
        check(&[0, 1], 2);
        check(&[9, 6, 4, 2, 3, 5, 7, 0, 1], 8);
    }

    #[test]
    fn smallest_and_borders() {
        check(&[0], 1);
        check(&[1], 0);
        check(&[1, 2, 3, 4], 0);
        check(&[4, 3, 2, 1], 0);
        check(&[0, 1, 2, 3], 4);
        check(&[0, 1, 2, 4], 3);
    }

    /// Svaki raspored svakog niza do n = 6.
    #[test]
    fn every_arrangement() {
        fn go(nums: &mut Vec<i32>, k: usize) {
            if k == nums.len() {
                check(nums, brute_force(nums));
                return;
            }
            for i in k..nums.len() {
                nums.swap(k, i);
                go(nums, k + 1);
                nums.swap(k, i);
            }
        }
        for n in 1..=6 {
            for gap in 0..=n {
                go(&mut (0..=n).filter(|&v| v != gap).collect(), 0);
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for round in 0..3_000 {
            let n = 1 + round % 60;
            let gap = (state >> 9) as i32 & i32::MAX;
            let mut nums: Vec<i32> = (0..=n).filter(|&v| v != gap % (n + 1)).collect();
            shuffle(&mut nums, &mut state);
            check(&nums, brute_force(&nums));
        }
    }

    /// Najduži niz iz zadatka; bez nule je zbir najveći.
    #[test]
    fn longest() {
        let mut state = 7;
        for gap in [0, 1, 4_999, 9_999, 10_000] {
            let mut nums: Vec<i32> = (0..=10_000).filter(|&v| v != gap).collect();
            check(&nums, gap);
            shuffle(&mut nums, &mut state);
            check(&nums, gap);
        }
    }

    /// Tvrdnja sa stranice: n * (n + 1) staje u i32 do n = 46.340.
    #[test]
    fn formula_limit() {
        assert!(46_340_i32.checked_mul(46_341).is_some());
        assert!(46_341_i32.checked_mul(46_342).is_none());
    }
}
