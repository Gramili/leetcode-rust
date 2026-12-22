//! LeetCode 74: Search a 2D Matrix.
//! https://leetcode.com/problems/search-a-2d-matrix/
//!
//! Svaki red tabele je rastuće uređen, a prvi broj reda je veći od
//! poslednjeg u prethodnom. Da li se `target` nalazi u tabeli?

pub mod full_scan;
pub mod one_array;
pub mod row_then_column;
pub mod staircase;

pub type Solver = fn(Vec<Vec<i32>>, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("full_scan", full_scan::search_matrix),
    ("staircase", staircase::search_matrix),
    ("one_array", one_array::search_matrix),
    ("row_then_column", row_then_column::search_matrix),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], target: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let found = solve(matrix.to_vec(), target);
            assert_eq!(found, expected, "{name}: {target} u {matrix:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        let matrix = [vec![1, 3, 5, 7], vec![10, 11, 16, 20], vec![23, 30, 34, 60]];
        check(&matrix, 3, true);
        check(&matrix, 13, false);
    }

    #[test]
    fn single_cell() {
        check(&[vec![5]], 4, false);
        check(&[vec![5]], 5, true);
        check(&[vec![5]], 6, false);
    }

    /// Između kraja jednog i početka sledećeg reda nema nijednog broja.
    #[test]
    fn gap_between_rows() {
        let matrix = [vec![1, 3], vec![8, 9]];
        for (target, expected) in [(3, true), (5, false), (7, false), (8, true)] {
            check(&matrix, target, expected);
        }
    }

    /// Svaki oblik do 8 x 8, i svaki broj od ispod najmanjeg do iznad
    /// najvećeg. U tabeli su samo parni, pa neparnih sigurno nema.
    #[test]
    fn every_shape_and_target() {
        for rows in 1..=8 {
            for cols in 1..=8 {
                let matrix: Vec<Vec<i32>> = (0..rows)
                    .map(|r| (0..cols).map(|c| 2 * (r * cols + c)).collect())
                    .collect();
                for target in -2..=2 * rows * cols {
                    let expected = target >= 0 && target < 2 * rows * cols && target % 2 == 0;
                    check(&matrix, target, expected);
                }
            }
        }
    }

    #[test]
    fn largest_with_extreme_values() {
        for (rows, cols) in [(100, 100), (1, 100), (100, 1)] {
            let last = rows * cols - 1;
            let matrix: Vec<Vec<i32>> = (0..rows)
                .map(|r| {
                    (0..cols)
                        .map(|c| match r * cols + c {
                            0 => -10_000,
                            i if i == last => 10_000,
                            i => i - 5_000,
                        })
                        .collect()
                })
                .collect();
            check(&matrix, -10_000, true);
            check(&matrix, 10_000, true);
            check(&matrix, -9_999, false);
            check(&matrix, 9_999, false);
            check(&matrix, -4_950, true);
        }
    }
}
