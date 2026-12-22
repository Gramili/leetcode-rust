//! LeetCode 18: 4Sum.
//! https://leetcode.com/problems/4sum/
//!
//! Dat je niz `nums` i broj `target`. Vrati sve različite četvorke brojeva
//! sa četiri različita mesta čiji je zbir `target`.

pub mod brute_force;
pub mod pair_sums;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::four_sum),
    ("pair_sums", pair_sums::four_sum),
    ("two_pointers", two_pointers::four_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled nije propisan, pa se uređuju i četvorke i brojevi u njima.
    /// Duplikati se namerno ne uklanjaju: ako postoje, test treba da padne.
    fn normal(mut all: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        all.iter_mut().for_each(|t| t.sort_unstable());
        all.sort_unstable();
        all
    }

    fn check(nums: &[i32], target: i32, expected: &[[i32; 4]]) {
        let expected = normal(expected.iter().map(|t| t.to_vec()).collect());
        for (name, solve) in SOLUTIONS {
            let got = normal(solve(nums.to_vec(), target));
            assert_eq!(got, expected, "{name}: {nums:?} target={target}");
        }
    }

    /// Nezavisan račun: prođe kroz moguće vrednosti a <= b <= c <= d i
    /// proveri da li ih u nizu ima dovoljno. Mesta se uopšte ne gledaju.
    fn by_values(nums: &[i32], target: i32, limit: i32) -> Vec<[i32; 4]> {
        let count = |x: i32| nums.iter().filter(|&&y| y == x).count();
        let mut out = vec![];
        for a in -limit..=limit {
            for b in a..=limit {
                for c in b..=limit {
                    let t = [a, b, c, target - a - b - c];
                    let enough = |&x: &i32| count(x) >= t.iter().filter(|&&y| y == x).count();
                    if t[3] >= c && t.iter().all(enough) {
                        out.push(t);
                    }
                }
            }
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[1, 0, -1, 0, -2, 2],
            0,
            &[[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]],
        );
        check(&[2, 2, 2, 2, 2], 8, &[[2, 2, 2, 2]]);
    }

    #[test]
    fn fewer_than_four_numbers() {
        check(&[0], 0, &[]);
        check(&[1, 2, 3], 6, &[]);
        check(&[1, 2, 3, 4], 10, &[[1, 2, 3, 4]]);
    }

    /// U i32 bi se zbir 4.000.000.000 prelio u -294.967.296.
    #[test]
    fn sum_does_not_fit_in_i32() {
        check(&[1_000_000_000; 4], -294_967_296, &[]);
        check(&[-1_000_000_000; 4], 294_967_296, &[]);
        check(
            &[1_000_000_000, 1_000_000_000, -1_000_000_000, 0, 0],
            1_000_000_000,
            &[[-1_000_000_000, 0, 1_000_000_000, 1_000_000_000]],
        );
    }

    #[test]
    fn negative_target_is_not_cut_too_early() {
        check(&[-5, -4, -3, -2, 1], -14, &[[-5, -4, -3, -2]]);
        check(&[1, -2, -5, -4, -3, 3, 3, 5], -11, &[[-5, -4, -3, 1]]);
    }

    #[test]
    fn duplicates() {
        check(&[0; 12], 0, &[[0, 0, 0, 0]]);
        check(&[1, 1, 1, 2, 2, 2], 6, &[[1, 1, 2, 2]]);
        check(&[-1, -1, -1, 3, 3], 0, &[[-1, -1, -1, 3]]);
    }

    #[test]
    fn random_small_values() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..2_000 {
            let limit = 1 + next(6) as i32;
            let mut value = || next(2 * limit as u64 + 1) as i32 - limit;
            let target = value() + value();
            let nums: Vec<i32> = (0..1 + value().unsigned_abs() + 9)
                .map(|_| value())
                .collect();
            check(&nums, target, &by_values(&nums, target, limit));
        }
    }
}
