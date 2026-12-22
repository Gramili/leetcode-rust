//! LeetCode 73: Set Matrix Zeroes.
//! https://leetcode.com/problems/set-matrix-zeroes/
//!
//! Ako je polje tabele nula, ceo njegov red i cela kolona postaju nule.
//! Menja se data tabela, a računaju se samo nule koje su bile u ulazu.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod doomed_row;
pub mod first_row_col;
pub mod full_copy;
pub mod row_col_flags;

pub type Solver = fn(&mut Vec<Vec<i32>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("full_copy", full_copy::set_zeroes),
    ("row_col_flags", row_col_flags::set_zeroes),
    ("first_row_col", first_row_col::set_zeroes),
    ("doomed_row", doomed_row::set_zeroes),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], expected: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            let mut copy = matrix.to_vec();
            solve(&mut copy);
            assert_eq!(copy, expected, "{name}: {matrix:?}");
        }
    }

    /// Direktno iz definicije: polje je nula ako je u polaznoj tabeli
    /// nula bilo gde u njegovom redu ili koloni.
    fn by_definition(matrix: &[Vec<i32>]) -> Vec<Vec<i32>> {
        let zero = |r: usize, c: usize| {
            matrix[r].contains(&0) || (0..matrix.len()).any(|i| matrix[i][c] == 0)
        };
        (0..matrix.len())
            .map(|r| {
                (0..matrix[0].len())
                    .map(|c| if zero(r, c) { 0 } else { matrix[r][c] })
                    .collect()
            })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[vec![1, 1, 1], vec![1, 0, 1], vec![1, 1, 1]],
            &[vec![1, 0, 1], vec![0, 0, 0], vec![1, 0, 1]],
        );
        check(
            &[vec![0, 1, 2, 0], vec![3, 4, 5, 2], vec![1, 3, 1, 5]],
            &[vec![0, 0, 0, 0], vec![0, 4, 5, 0], vec![0, 3, 1, 0]],
        );
    }

    #[test]
    fn single_cell_row_and_column() {
        check(&[vec![5]], &[vec![5]]);
        check(&[vec![0]], &[vec![0]]);
        check(&[vec![1, 0, 3]], &[vec![0, 0, 0]]);
        check(&[vec![1], vec![0], vec![3]], &[vec![0], vec![0], vec![0]]);
    }

    /// Nula u prvom redu ne sme da obriše prvu kolonu, i obrnuto.
    #[test]
    fn zero_on_the_border() {
        check(
            &[vec![1, 0, 3], vec![4, 5, 6], vec![7, 8, 9]],
            &[vec![0, 0, 0], vec![4, 0, 6], vec![7, 0, 9]],
        );
        check(
            &[vec![1, 2, 3], vec![0, 5, 6], vec![7, 8, 9]],
            &[vec![0, 2, 3], vec![0, 0, 0], vec![0, 8, 9]],
        );
    }

    /// Krajnje vrednosti su obični brojevi, a ne oznake.
    #[test]
    fn extreme_values_survive() {
        check(
            &[vec![i32::MIN, 7], vec![i32::MAX, 0]],
            &[vec![i32::MIN, 0], vec![0, 0]],
        );
    }

    /// Sve tabele 3 x 3 u kojima je svako polje ili nula ili nije.
    #[test]
    fn every_small_pattern() {
        for bits in 0..512 {
            let matrix: Vec<Vec<i32>> = (0..3)
                .map(|r| {
                    (0..3)
                        .map(|c| {
                            if bits >> (3 * r + c) & 1 == 1 {
                                0
                            } else {
                                3 * r + c + 1
                            }
                        })
                        .collect()
                })
                .collect();
            check(&matrix, &by_definition(&matrix));
        }
    }

    #[test]
    fn random_and_largest() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for round in 0..800 {
            let (rows, cols) = match round {
                0 => (200, 200),
                1 => (1, 200),
                2 => (200, 1),
                _ => (1 + next(12) as usize, 1 + next(12) as usize),
            };
            let rare = 1 + next(60);
            let matrix: Vec<Vec<i32>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| {
                            if next(rare) == 0 {
                                0
                            } else {
                                next(9) as i32 - 4
                            }
                        })
                        .collect()
                })
                .collect();
            check(&matrix, &by_definition(&matrix));
        }
    }
}
