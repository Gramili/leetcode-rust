//! LeetCode 15: 3Sum.
//! https://leetcode.com/problems/3sum/
//!
//! Dat je niz `nums`. Vrati sve različite trojke brojeva sa tri različita
//! mesta čiji je zbir nula. Iste vrednosti se navode samo jednom.

pub mod brute_force;
pub mod hash_set;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::three_sum),
    ("hash_set", hash_set::three_sum),
    ("two_pointers", two_pointers::three_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled trojki i brojeva u njima nije propisan, pa se oba uređuju.
    /// Duplikati se namerno ne uklanjaju: ako postoje, test treba da padne.
    fn normal(mut all: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        all.iter_mut().for_each(|t| t.sort_unstable());
        all.sort_unstable();
        all
    }

    fn check(nums: &[i32], expected: &[[i32; 3]]) {
        let expected = normal(expected.iter().map(|t| t.to_vec()).collect());
        for (name, solve) in SOLUTIONS {
            assert_eq!(normal(solve(nums.to_vec())), expected, "{name}: {nums:?}");
        }
    }

    /// Nezavisan račun: prođe kroz moguće vrednosti a <= b <= c i proveri
    /// da li ih u nizu ima dovoljno. Mesta u nizu se uopšte ne gledaju.
    fn by_values(nums: &[i32], limit: i32) -> Vec<[i32; 3]> {
        let count = |x: i32| nums.iter().filter(|&&y| y == x).count();
        let mut out = vec![];
        for a in -limit..=limit {
            for b in a..=limit {
                let t = [a, b, -a - b];
                let enough = |&x: &i32| count(x) >= t.iter().filter(|&&y| y == x).count();
                if t[2] >= b && t.iter().all(enough) {
                    out.push(t);
                }
            }
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[-1, 0, 1, 2, -1, -4], &[[-1, -1, 2], [-1, 0, 1]]);
        check(&[0, 1, 1], &[]);
        check(&[0, 0, 0], &[[0, 0, 0]]);
    }

    #[test]
    fn duplicates_give_one_triple() {
        check(&[0; 10], &[[0, 0, 0]]);
        check(&[-2, 0, 0, 2, 2], &[[-2, 0, 2]]);
        check(&[-1, -1, -1, 2, 2], &[[-1, -1, 2]]);
        check(&[0, 0, 1], &[]);
        check(&[-4, 2, 2, 2], &[[-4, 2, 2]]);
        check(&[4, -2, -2], &[[-2, -2, 4]]);
    }

    #[test]
    fn one_sign_only() {
        check(&[1, 2, 3, 4], &[]);
        check(&[-1, -2, -3], &[]);
    }

    #[test]
    fn extreme_values() {
        check(
            &[-100_000, 100_000, 0, 50_000, 50_000],
            &[[-100_000, 0, 100_000], [-100_000, 50_000, 50_000]],
        );
        check(&[100_000; 3], &[]);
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
            let limit = 1 + next(8) as i32;
            let nums: Vec<i32> = (0..3 + next(12))
                .map(|_| next(2 * limit as u64 + 1) as i32 - limit)
                .collect();
            check(&nums, &by_values(&nums, limit));
        }
    }
}
