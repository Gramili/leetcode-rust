//! LeetCode 54: Spiral Matrix.
//! https://leetcode.com/problems/spiral-matrix/
//!
//! Svi brojevi tabele redom kojim ih obilazi spirala: desno, dole, levo, gore.

pub mod peel_and_turn;
pub mod run_lengths;
pub mod shrinking_bounds;
pub mod visited_marks;

pub type Solver = fn(Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("peel_and_turn", peel_and_turn::spiral_order),
    ("visited_marks", visited_marks::spiral_order),
    ("run_lengths", run_lengths::spiral_order),
    ("shrinking_bounds", shrinking_bounds::spiral_order),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(matrix.to_vec()), expected, "{name}: {matrix:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]],
            &[1, 2, 3, 6, 9, 8, 7, 4, 5],
        );
        check(
            &[vec![1, 2, 3, 4], vec![5, 6, 7, 8], vec![9, 10, 11, 12]],
            &[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7],
        );
    }

    /// Ovde se najčešće neki broj uzme dvaput.
    #[test]
    fn single_row_and_column() {
        check(&[vec![7]], &[7]);
        check(&[vec![1, 2, 3]], &[1, 2, 3]);
        check(&[vec![1], vec![2], vec![3]], &[1, 2, 3]);
    }

    /// Tabela se popuni tako da je odgovor 0, 1, 2, ...: broj polja je broj
    /// onih koja su u spoljnim prstenovima ili pre njega u istom prstenu.
    #[test]
    fn every_shape() {
        for rows in 1..=9_usize {
            for cols in 1..=9_usize {
                let before = |r: usize, c: usize| {
                    let ring = r.min(c).min(rows - 1 - r).min(cols - 1 - c);
                    let (h, w) = (rows - 2 * ring, cols - 2 * ring);
                    let (r, c) = (r - ring, c - ring);
                    let inside = if r == 0 {
                        c
                    } else if c == w - 1 {
                        w - 1 + r
                    } else if r == h - 1 {
                        w + h - 2 + (w - 1 - c)
                    } else {
                        2 * w + h - 3 + (h - 1 - r)
                    };
                    (rows * cols - h * w + inside) as i32
                };
                let matrix: Vec<Vec<i32>> = (0..rows)
                    .map(|r| (0..cols).map(|c| before(r, c)).collect())
                    .collect();
                let expected: Vec<i32> = (0..(rows * cols) as i32).collect();
                check(&matrix, &expected);
            }
        }
    }
}
