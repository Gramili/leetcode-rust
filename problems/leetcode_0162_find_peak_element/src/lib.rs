//! LeetCode 162: Find Peak Element.
//! https://leetcode.com/problems/find-peak-element/
//!
//! Vrh je element strogo veći od oba suseda; van niza je −∞. Susedni
//! elementi nikad nisu jednaki. Vrati indeks bilo kog vrha, u O(log n).

pub mod binary_slope;
pub mod first_descent;
pub mod global_max;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("first_descent", first_descent::find_peak_element),
    ("global_max", global_max::find_peak_element),
    ("binary_slope", binary_slope::find_peak_element),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Nezavisna provera: odgovor je indeks u nizu, i veći je od suseda.
    fn is_peak(nums: &[i32], i: i32) -> bool {
        let Ok(i) = usize::try_from(i) else {
            return false;
        };
        i < nums.len()
            && (i == 0 || nums[i - 1] < nums[i])
            && (i + 1 == nums.len() || nums[i + 1] < nums[i])
    }

    fn check(nums: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec());
            assert!(is_peak(nums, got), "{name}: {nums:?} -> {got}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 1]);
        check(&[1, 2, 1, 3, 5, 6, 4]);
    }

    #[test]
    fn edges_count_as_minus_infinity() {
        check(&[7]);
        check(&[1, 2]);
        check(&[2, 1]);
        check(&[1, 2, 3, 4, 5]);
        check(&[5, 4, 3, 2, 1]);
    }

    /// Krajnje vrednosti: i32::MIN je i dalje veći od −∞ van niza.
    #[test]
    fn extreme_values() {
        check(&[i32::MIN]);
        check(&[i32::MIN, i32::MAX]);
        check(&[i32::MAX, i32::MIN]);
        check(&[i32::MIN, i32::MIN + 1, i32::MIN]);
        check(&[i32::MAX - 1, i32::MAX, i32::MAX - 1, i32::MAX]);
    }

    /// Isti najveći broj na dva mesta: oba su vrhovi, jer susedi nisu jednaki.
    #[test]
    fn repeated_maximum() {
        check(&[3, 9, 1, 9, 2]);
        check(&[9, 1, 9]);
    }

    fn random(seed: u64, n: usize, spread: u64) -> Vec<i32> {
        let mut s = seed;
        let mut next = move || {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            s
        };
        let mut nums: Vec<i32> = Vec::with_capacity(n);
        while nums.len() < n {
            let v = ((next() % spread) as i64 - (spread / 2) as i64) as i32;
            // Susedi ne smeju da budu jednaki.
            if nums.last() != Some(&v) {
                nums.push(v);
            }
        }
        nums
    }

    #[test]
    fn random_small_and_varied() {
        for seed in 1..2_000u64 {
            let n = 1 + (seed as usize % 25);
            check(&random(
                seed * 7919,
                n,
                [2, 3, 10, 1_000][seed as usize % 4],
            ));
        }
    }

    /// Najveće ograničenje: 1.000 elemenata, i jedan vrh na svakom mestu.
    #[test]
    fn largest_inputs() {
        check(&random(42, 1_000, u64::from(u32::MAX)));
        let n = 1_000i32;
        for peak in 0..n {
            let nums: Vec<i32> = (0..n).map(|i| -((i - peak).abs())).collect();
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(nums.clone()), peak, "{name}");
            }
        }
    }
}
