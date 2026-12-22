//! LeetCode 152: Maximum Product Subarray.
//! https://leetcode.com/problems/maximum-product-subarray/
//!
//! U nizu celih brojeva nađi neprekidan deo sa najvećim proizvodom i vrati
//! taj proizvod. Deo mora da ima bar jedan broj.

pub mod brute_force;
pub mod high_low;
pub mod prefix_suffix;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::max_product),
    ("high_low", high_low::max_product),
    ("prefix_suffix", prefix_suffix::max_product),
];

/// Niz dužine `n` sa brojevima od -10 do 10, u kom proizvod svakog dela
/// staje u `i32`: broj koji bi to pokvario postaje nula. Broj veći od 1
/// po apsolutnoj vrednosti dolazi jednom od `big` puta, a inače je to
/// 1 ili -1, i nula jednom od `16 * big` puta.
pub fn valid_input(n: usize, big: u64, next: &mut impl FnMut(u64) -> u64) -> Vec<i32> {
    let mut product = 1_i64;
    (0..n)
        .map(|_| {
            let size = match (next(big), next(16 * big)) {
                (0, _) => 2 + next(9) as i32,
                (_, 0) => 0,
                _ => 1,
            };
            let x = if next(2) == 0 { -size } else { size };
            product *= i64::from(x).abs().max(1);
            if x == 0 || product > i64::from(i32::MAX) {
                product = 1;
                0
            } else {
                x
            }
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Nezavisna provera: svaki deo, proizvod u i64.
    fn expected(nums: &[i32]) -> i32 {
        let mut best = i64::MIN;
        for a in 0..nums.len() {
            let mut p = 1_i64;
            for &x in &nums[a..] {
                p *= i64::from(x);
                best = best.max(p);
            }
        }
        best as i32
    }

    fn check(nums: &[i32], answer: i32) {
        assert_eq!(expected(nums), answer, "provera: {nums:?}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), answer, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 3, -2, 4], 6);
        check(&[-2, 0, -1], 0);
    }

    #[test]
    fn signs() {
        check(&[-2, 3, -4], 24);
        check(&[-2], -2);
        check(&[-2, -3], 6);
        check(&[3, -1, 4], 4);
        check(&[-1, -2, -3], 6);
        check(&[2, -5, -2, -4, 3], 24);
    }

    #[test]
    fn zeros() {
        check(&[0], 0);
        check(&[0, 0, 0], 0);
        check(&[-3, 0, -2], 0);
        check(&[0, -2, 0], 0);
        check(&[-2, 0, 3, -1, 2, 0, -5, -1], 5);
    }

    #[test]
    fn largest_allowed() {
        // 2^30 staje, a deo od 31 dvojke ne bi stao.
        let mut nums = vec![2; 30];
        nums.push(-1);
        check(&nums, 1 << 30);
        let mut long = vec![1; 20_000];
        long[0] = -1;
        long[19_999] = -7;
        check(&long, 7);
        let ones = vec![-1; 3_000];
        check(&ones, 1);
    }

    #[test]
    fn random_against_all_parts() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % n
        };
        for round in 0..20_000 {
            let n = 1 + next(40) as usize;
            let nums = valid_input(n, 1 + round % 4, &mut next);
            let answer = expected(&nums);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(nums.clone()), answer, "{name}: {nums:?}");
            }
        }
    }
}
