//! LeetCode 480: Sliding Window Median.
//! https://leetcode.com/problems/sliding-window-median/
//!
//! Prozor od k uzastopnih brojeva klizi po nizu, mesto po mesto. Za svaki
//! položaj treba medijana: srednji po veličini, a kad je k paran, prosek dva
//! srednja. Niz ima od 1 do 10^5 brojeva, bilo koji i32, a k je od 1 do n.

pub mod block_lists;
pub mod sort_each;
pub mod sorted_window;
pub mod two_heaps;
pub mod two_sets;

pub type Solution = fn(Vec<i32>, i32) -> Vec<f64>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("sort_each", sort_each::median_sliding_window),
    ("sorted_window", sorted_window::median_sliding_window),
    ("two_heaps", two_heaps::median_sliding_window),
    ("two_sets", two_sets::median_sliding_window),
    ("block_lists", block_lists::median_sliding_window),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor koji ništa ne uređuje: broj je na mestu m kad je manjih od njega
    /// najviše m, a manjih i jednakih više od m.
    fn simple(nums: &[i32], k: usize) -> Vec<f64> {
        let nth = |window: &[i32], m: usize| -> i64 {
            let fits = |x: &&i32| {
                let less = window.iter().filter(|y| y < x).count();
                let not_greater = window.iter().filter(|y| y <= x).count();
                less <= m && m < not_greater
            };
            i64::from(*window.iter().find(fits).unwrap())
        };
        nums.windows(k)
            .map(|w| (nth(w, (k - 1) / 2) + nth(w, k / 2)) as f64 / 2.0)
            .collect()
    }

    fn check(nums: &[i32], k: usize) {
        let expected = simple(nums, k);
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(nums.to_vec(), k as i32),
                expected,
                "{name}: {nums:?}, k = {k}"
            );
        }
    }

    fn check_all(nums: &[i32]) {
        (1..=nums.len()).for_each(|k| check(nums, k));
    }

    fn generator() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        let first = [1, 3, -1, -3, 5, 3, 6, 7];
        assert_eq!(simple(&first, 3), [1.0, -1.0, -1.0, 3.0, 5.0, 6.0]);
        check(&first, 3);
        let second = [1, 2, 3, 4, 2, 3, 1, 4, 2];
        assert_eq!(simple(&second, 3), [2.0, 3.0, 3.0, 3.0, 2.0, 3.0, 2.0]);
        check(&second, 3);
    }

    #[test]
    fn borders() {
        check(&[7], 1);
        check_all(&[5, 5, 5, 5, 5, 5, 5]);
        check_all(&[1, 4]);
        check_all(&[4, 1, 4, 1, 1, 4, 4]);
        check_all(&(0..12).collect::<Vec<_>>());
        check_all(&(0..12).rev().collect::<Vec<_>>());
        check_all(&[-3, -2, -5, -2, -3]);
    }

    /// Zbir dva srednja ne staje u i32, a prosek mora da bude tačan.
    #[test]
    fn extreme_values() {
        let (lo, hi) = (i32::MIN, i32::MAX);
        for (nums, want) in [
            ([hi, hi], 2_147_483_647.0),
            ([lo, lo], -2_147_483_648.0),
            ([lo, hi], -0.5),
            ([hi, hi - 1], 2_147_483_646.5),
        ] {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(nums.to_vec(), 2), [want], "{name}");
            }
        }
        check_all(&[lo, hi, hi, lo, hi, 0, lo, lo, -1, hi]);
    }

    /// Svi nizovi do sedam brojeva sa tri vrednosti, i svako k.
    #[test]
    fn every_short_array() {
        for n in 1..=7_u32 {
            for code in 0..3_i32.pow(n) {
                let nums: Vec<i32> = (0..n).map(|i| code / 3_i32.pow(i) % 3).collect();
                check_all(&nums);
            }
        }
    }

    #[test]
    fn random() {
        let mut below = generator();
        for round in 0..4_000 {
            let top = [2, 10, 1_000, 2_147_483_647][round % 4];
            let n = 1 + below(40);
            let nums: Vec<i32> = (0..n)
                .map(|_| (below(2 * top + 1) as i64 - top as i64) as i32)
                .collect();
            check(&nums, 1 + below(n));
        }
    }

    /// Najduži niz. Uzor je tu prespor, pa se četiri brža porede međusobno,
    /// i za mali prozor sa uređivanjem svakog.
    #[test]
    fn longest() {
        let mut below = generator();
        let n = 100_000;
        let random: Vec<i32> = (0..n).map(|_| below(1 << 32) as u32 as i32).collect();
        let few: Vec<i32> = (0..n).map(|_| below(5) as i32).collect();
        let rising: Vec<i32> = (0..n).collect();
        let falling: Vec<i32> = (0..n).rev().collect();
        for nums in [random, few, rising, falling] {
            for k in [1, 10, 30_001, 50_000, 99_999] {
                let expected = block_lists::median_sliding_window(nums.clone(), k);
                assert_eq!(expected.len(), (n - k + 1) as usize);
                for (name, solve) in SOLUTIONS {
                    // sorted_window ovde sme samo mali ili skoro ceo prozor
                    let slow = ["sort_each", "sorted_window"].contains(&name);
                    if !slow || k <= 10 || k >= n - 1 {
                        assert!(solve(nums.clone(), k) == expected, "{name}, k = {k}");
                    }
                }
            }
        }
    }
}
