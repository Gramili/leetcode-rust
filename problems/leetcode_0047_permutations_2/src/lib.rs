//! LeetCode 47: Permutations II.
//! https://leetcode.com/problems/permutations-ii/
//!
//! Svi različiti redosledi datih brojeva, kad među njima ima jednakih.

pub mod counts;
pub mod next_order;
pub mod seen_values;
pub mod set_of_all;
pub mod skip_equal;

pub type Solver = fn(Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("set_of_all", set_of_all::permute_unique),
    ("skip_equal", skip_equal::permute_unique),
    ("seen_values", seen_values::permute_unique),
    ("counts", counts::permute_unique),
    ("next_order", next_order::permute_unique),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled rezultata nije propisan, pa se poredi sortiran.
    fn check(nums: &[i32], expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            let mut got = solve(nums.to_vec());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 1, 2], &[&[1, 1, 2], &[1, 2, 1], &[2, 1, 1]]);
        check(
            &[1, 2, 3],
            &[
                &[1, 2, 3],
                &[1, 3, 2],
                &[2, 1, 3],
                &[2, 3, 1],
                &[3, 1, 2],
                &[3, 2, 1],
            ],
        );
    }

    #[test]
    fn single_and_all_equal() {
        check(&[7], &[&[7]]);
        check(&[-3, -3, -3, -3], &[&[-3, -3, -3, -3]]);
    }

    /// Jednaki nisu susedi u ulazu; bez sortiranja to ume da promakne.
    #[test]
    fn equal_values_apart() {
        check(
            &[2, 1, 2, 1],
            &[
                &[1, 1, 2, 2],
                &[1, 2, 1, 2],
                &[1, 2, 2, 1],
                &[2, 1, 1, 2],
                &[2, 1, 2, 1],
                &[2, 2, 1, 1],
            ],
        );
    }

    /// Formula: n! podeljeno faktorijelom broja ponavljanja svake vrednosti.
    fn count(nums: &[i32]) -> usize {
        let factorial = |n: usize| (1..=n).product::<usize>();
        let mut sorted = nums.to_vec();
        sorted.sort_unstable();
        sorted
            .chunk_by(|a, b| a == b)
            .fold(factorial(nums.len()), |all, g| all / factorial(g.len()))
    }

    /// Ima ih koliko treba, svi su različiti i od istih su brojeva.
    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for round in 0..120 {
            // Mali opseg daje mnogo jednakih, veliki skoro nijedan.
            let range = [2, 3, 5, 21][round % 4];
            let nums: Vec<i32> = (0..1 + next(8))
                .map(|_| next(range) as i32 - (range / 2) as i32)
                .collect();
            let mut sorted = nums.clone();
            sorted.sort_unstable();
            for (name, solve) in SOLUTIONS {
                let mut got = solve(nums.clone());
                assert_eq!(got.len(), count(&nums), "{name}: {nums:?}");
                got.sort_unstable();
                assert!(got.windows(2).all(|w| w[0] != w[1]), "{name}: {nums:?}");
                for mut order in got {
                    order.sort_unstable();
                    assert_eq!(order, sorted, "{name}: {nums:?}");
                }
            }
        }
    }
}
