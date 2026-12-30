//! LeetCode 378: Kth Smallest Element in a Sorted Matrix.
//! https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/
//!
//! Tabela n x n raste po redovima i po kolonama: koji je k-ti broj po
//! veličini, kad se jednaki broje svaki za sebe? n je do 300, brojevi su
//! između -10^9 i 10^9. Traži se manje od O(n^2) memorije.

pub mod flatten;
pub mod heap;
pub mod value_search;

pub type Solution = fn(Vec<Vec<i32>>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("flatten", flatten::kth_smallest),
    ("heap", heap::kth_smallest),
    ("value_search", value_search::kth_smallest),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(matrix.to_vec(), k), expected, "{name}: k = {k}");
        }
    }

    /// Svako k (ili svako `step`-to) prema uređenom spisku svih brojeva.
    fn check_all(matrix: &[Vec<i32>], step: usize) {
        let mut all = matrix.concat();
        all.sort_unstable();
        for at in (0..all.len()).step_by(step).chain([all.len() - 1]) {
            check(matrix, at as i32 + 1, all[at]);
        }
    }

    #[test]
    fn leetcode_examples() {
        let matrix = [vec![1, 5, 9], vec![10, 11, 13], vec![12, 13, 15]];
        check(&matrix, 8, 13);
        check_all(&matrix, 1);
        check(&[vec![-5]], 1, -5);
    }

    #[test]
    fn negative_and_equal() {
        // (-3 + -2) / 2 je u Rustu -2: ko tako računa sredinu, vrti se zauvek
        check_all(&[vec![-3, -2], vec![-2, -2]], 1);
        check_all(&[vec![-3, -3], vec![-3, -2]], 1);
        check_all(&[vec![-7, -4, 0], vec![-4, -4, 1], vec![-1, 0, 2]], 1);
        check_all(&vec![vec![6; 5]; 5], 1);
    }

    #[test]
    fn full_i32_range() {
        check_all(&[vec![i32::MIN, 0], vec![-1, i32::MAX]], 1);
        check_all(&[vec![i32::MIN, i32::MAX], vec![i32::MAX, i32::MAX]], 1);
        check_all(&[vec![i32::MIN, i32::MIN], vec![i32::MIN, i32::MIN + 1]], 1);
        check_all(&[vec![-1_000_000_000, 5], vec![7, 1_000_000_000]], 1);
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % limit
        }

        /// Svako polje je bar koliko i veće od gornjeg i levog.
        fn matrix(&mut self, n: usize, start: i32, jump: u64) -> Vec<Vec<i32>> {
            let mut matrix = vec![vec![start; n]; n];
            for r in 0..n {
                for c in 0..n {
                    let up = if r > 0 { matrix[r - 1][c] } else { start };
                    let left = if c > 0 { matrix[r][c - 1] } else { start };
                    matrix[r][c] = up.max(left) + self.below(jump) as i32;
                }
            }
            matrix
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..4_000 {
            let n = 1 + random.below(7) as usize;
            let jump = [1, 2, 4, 90_000_000][random.below(4) as usize];
            let start = random.below(41) as i32 - 30;
            check_all(&random.matrix(n, start, jump), 1);
        }
    }

    #[test]
    fn largest() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for jump in [1, 3, 3_300_000] {
            check_all(&random.matrix(300, -1_000_000_000, jump), 4_999);
        }
    }
}
