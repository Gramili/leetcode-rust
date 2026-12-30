//! LeetCode 498: Diagonal Traverse.
//! https://leetcode.com/problems/diagonal-traverse/
//!
//! Vrati sve brojeve tabele m x n po dijagonalama, od gornjeg levog ugla,
//! naizmenično naviše i naniže. Polja ima najviše 10^4, a brojevi su od
//! -10^5 do 10^5.

pub mod diagonal_bounds;
pub mod group_by_sum;
pub mod walk;

pub type Solution = fn(Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("group_by_sum", group_by_sum::find_diagonal_order),
    ("walk", walk::find_diagonal_order),
    ("diagonal_bounds", diagonal_bounds::find_diagonal_order),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Tabela u kojoj je svaki broj drugačiji, pa se vidi svaka zamena.
    fn table(rows: usize, cols: usize) -> Vec<Vec<i32>> {
        (0..rows)
            .map(|r| (0..cols).map(|c| (r * cols + c) as i32 - 7).collect())
            .collect()
    }

    fn check(mat: &[Vec<i32>], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let size = (mat.len(), mat[0].len());
            assert_eq!(solve(mat.to_vec()), expected, "{name}: {size:?}");
        }
    }

    /// Po definiciji: polja uređena po zbiru, pa po redu, naviše ili naniže.
    fn expected(mat: &[Vec<i32>]) -> Vec<i32> {
        let mut cells: Vec<(usize, isize, i32)> = Vec::new();
        for (r, row) in mat.iter().enumerate() {
            for (c, &value) in row.iter().enumerate() {
                let sign = if (r + c) % 2 == 0 { -1 } else { 1 };
                cells.push((r + c, sign * r as isize, value));
            }
        }
        cells.sort_unstable();
        cells.into_iter().map(|cell| cell.2).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]],
            &[1, 2, 4, 7, 5, 3, 6, 8, 9],
        );
        check(&[vec![1, 2], vec![3, 4]], &[1, 2, 3, 4]);
    }

    #[test]
    fn borders() {
        check(&[vec![5]], &[5]);
        // Jedan red i jedna kolona ostaju kakvi jesu.
        check(&[vec![1, 2, 3, 4]], &[1, 2, 3, 4]);
        check(&[vec![1], vec![2], vec![3]], &[1, 2, 3]);
        check(&[vec![1, 2, 3], vec![4, 5, 6]], &[1, 2, 4, 5, 3, 6]);
        check(&[vec![1, 2], vec![3, 4], vec![5, 6]], &[1, 2, 3, 5, 4, 6]);
        check(
            &[vec![-100_000, 100_000], vec![100_000, -100_000]],
            &[-100_000, 100_000, 100_000, -100_000],
        );
    }

    #[test]
    fn every_small_size() {
        for rows in 1..=14 {
            for cols in 1..=14 {
                let mat = table(rows, cols);
                check(&mat, &expected(&mat));
            }
        }
    }

    #[test]
    fn largest_input() {
        for (rows, cols) in [(1, 10_000), (10_000, 1), (100, 100), (2, 5_000), (3_333, 3)] {
            let mat = table(rows, cols);
            check(&mat, &expected(&mat));
        }
    }
}
