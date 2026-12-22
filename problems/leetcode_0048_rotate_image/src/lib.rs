//! LeetCode 48: Rotate Image.
//! https://leetcode.com/problems/rotate-image/
//!
//! Okreni matricu n x n za 90 stepeni u smeru kazaljke na satu. Traži se
//! izmena u mestu, bez druge matrice.

// Potpis sa `&mut Vec<Vec<i32>>` zadaje LeetCode.
#![allow(clippy::ptr_arg)]

pub mod flip_and_transpose;
pub mod four_way;
pub mod new_matrix;

pub type Solver = fn(&mut Vec<Vec<i32>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("new_matrix", new_matrix::rotate),
    ("four_way", four_way::rotate),
    ("flip_and_transpose", flip_and_transpose::rotate),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], expected: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            let mut rotated = matrix.to_vec();
            solve(&mut rotated);
            assert_eq!(rotated, expected, "{name}: {matrix:?}");
        }
    }

    /// Matrica sa različitim brojevima, da se svaka greška vidi.
    fn numbered(n: usize) -> Vec<Vec<i32>> {
        (0..n)
            .map(|r| (0..n).map(|c| (r * n + c) as i32 - 50).collect())
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]],
            &[vec![7, 4, 1], vec![8, 5, 2], vec![9, 6, 3]],
        );
        check(
            &[
                vec![5, 1, 9, 11],
                vec![2, 4, 8, 10],
                vec![13, 3, 6, 7],
                vec![15, 14, 12, 16],
            ],
            &[
                vec![15, 13, 2, 5],
                vec![14, 3, 4, 1],
                vec![12, 6, 8, 9],
                vec![16, 7, 10, 11],
            ],
        );
    }

    #[test]
    fn smallest() {
        check(&[vec![7]], &[vec![7]]);
        check(&[vec![1, 2], vec![3, 4]], &[vec![3, 1], vec![4, 2]]);
    }

    #[test]
    fn every_size_by_definition() {
        for n in 1..=25 {
            let matrix = numbered(n);
            let expected: Vec<Vec<i32>> = (0..n)
                .map(|r| (0..n).map(|c| matrix[n - 1 - c][r]).collect())
                .collect();
            check(&matrix, &expected);
        }
    }

    #[test]
    fn four_turns_return_the_start() {
        for (name, solve) in SOLUTIONS {
            for n in 1..=12 {
                let mut matrix = numbered(n);
                for _ in 0..4 {
                    solve(&mut matrix);
                }
                assert_eq!(matrix, numbered(n), "{name}: n = {n}");
            }
        }
    }
}
