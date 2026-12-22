//! LeetCode 16: 3Sum Closest.
//! https://leetcode.com/problems/3sum-closest/
//!
//! Dat je niz `nums` i broj `target`. Vrati zbir tri broja sa različitih
//! mesta koji je najbliži broju `target`. Takav zbir je tačno jedan.

pub mod binary_search;
pub mod brute_force;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::three_sum_closest),
    ("binary_search", binary_search::three_sum_closest),
    ("two_pointers", two_pointers::three_sum_closest),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?} target={target}");
        }
    }

    /// Nezavisan račun: skup svih zbirova od nula, jednog, dva i tri broja
    /// gradi se dodavanjem elementa po elementa. Vraća najmanje rastojanje.
    fn best_distance(nums: &[i32], target: i32) -> u32 {
        use std::collections::BTreeSet;
        let mut sums: [BTreeSet<i32>; 4] = Default::default();
        sums[0].insert(0);
        for &x in nums {
            for size in (1..4).rev() {
                let longer: Vec<i32> = sums[size - 1].iter().map(|s| s + x).collect();
                sums[size].extend(longer);
            }
        }
        sums[3].iter().map(|s| s.abs_diff(target)).min().unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check(&[-1, 2, 1, -4], 1, 2);
        check(&[0, 0, 0], 1, 0);
    }

    #[test]
    fn only_three_numbers() {
        check(&[5, -2, 9], 100, 12);
        check(&[5, -2, 9], -100, 12);
    }

    /// Cilj je van domašaja, pa pobeđuju tri najveća ili tri najmanja.
    #[test]
    fn target_out_of_reach() {
        check(&[4, 1, 3, 2], 10_000, 9);
        check(&[4, 1, 3, 2], -10_000, 6);
        check(&[1000; 5], -10_000, 3000);
        check(&[-1000; 5], 10_000, -3000);
    }

    #[test]
    fn exact_sum_and_duplicates() {
        check(&[1, 1, 1, 0], 3, 3);
        check(&[1, 1, 1, 0], -100, 2);
        check(&[-3, 0, 1, 5, 9], 8, 7);
    }

    /// Nasumično se dešava i da dva zbira budu jednako daleko. Zadatak to
    /// isključuje, pa se ovde poredi rastojanje, a ne sam zbir.
    #[test]
    fn random_distances() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..3_000 {
            let range = 1 + next(40);
            let nums: Vec<i32> = (0..3 + next(10))
                .map(|_| next(2 * range + 1) as i32 - range as i32)
                .collect();
            let target = next(8 * range + 1) as i32 - 4 * range as i32;
            let expected = best_distance(&nums, target);
            for (name, solve) in SOLUTIONS {
                let got = solve(nums.clone(), target);
                assert_eq!(
                    got.abs_diff(target),
                    expected,
                    "{name}: {nums:?} target={target}"
                );
            }
        }
    }
}
