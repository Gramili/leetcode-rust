//! LeetCode 240: Search a 2D Matrix II.
//! https://leetcode.com/problems/search-a-2d-matrix-ii/
//!
//! Svaki red matrice raste sleva nadesno, a svaka kolona odozgo nadole.
//! Da li je `target` u njoj? Strane su od 1 do 300, a brojevi i `target`
//! od −10⁹ do 10⁹. Jednaki brojevi su dozvoljeni.

pub mod brute_force;
pub mod shorter_side;
pub mod staircase;

pub type Solution = fn(Vec<Vec<i32>>, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::search_matrix),
    ("shorter_side", shorter_side::search_matrix),
    ("staircase", staircase::search_matrix),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], target: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(matrix.to_vec(), target);
            assert_eq!(got, expected, "{name}: {target} u {matrix:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        let matrix = [
            vec![1, 4, 7, 11, 15],
            vec![2, 5, 8, 12, 19],
            vec![3, 6, 9, 16, 22],
            vec![10, 13, 14, 17, 24],
            vec![18, 21, 23, 26, 30],
        ];
        check(&matrix, 5, true);
        check(&matrix, 20, false);
    }

    #[test]
    fn edges() {
        check(&[vec![7]], 7, true);
        check(&[vec![7]], 6, false);
        check(&[vec![7]], 8, false);
        // Jedan red i jedna kolona.
        check(&[vec![-5, -1, 0, 3]], -5, true);
        check(&[vec![-5, -1, 0, 3]], 2, false);
        check(&[vec![-5], vec![-1], vec![3]], 3, true);
        check(&[vec![-5], vec![-1], vec![3]], 4, false);
        // Jednaki brojevi.
        check(&[vec![1, 1, 1], vec![1, 1, 2]], 2, true);
        check(&[vec![1, 1, 1], vec![1, 1, 1]], 1, true);
        check(&[vec![2, 2, 2], vec![2, 2, 2]], 1, false);
        // Granice opsega.
        let edge = 1_000_000_000;
        check(&[vec![-edge, edge]], edge, true);
        check(&[vec![-edge, edge]], -edge, true);
    }

    /// Redovi se ne nadovezuju, pa pretraga kao u zadatku 74 promašuje:
    /// poslednji red koji počinje najviše sa 11 je četvrti, a 11 je u prvom.
    #[test]
    fn rows_overlap() {
        let matrix = [vec![1, 4, 7, 11], vec![2, 5, 8, 12], vec![10, 13, 14, 17]];
        let row = matrix.partition_point(|row| row[0] <= 11) - 1;
        assert_eq!(row, 2);
        assert!(matrix[row].binary_search(&11).is_err());
        check(&matrix, 11, true);
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..1_500 {
            // I dugačke: 1 × 40, 40 × 1 i sve između.
            let (rows, columns) = match round % 3 {
                0 => (1 + next(8), 1 + next(8)),
                1 => (1 + next(3), 1 + next(40)),
                _ => (1 + next(40), 1 + next(3)),
            };
            // Korak sme da bude i nula, pa ima jednakih suseda.
            let jump = 1 + next(5);
            let mut matrix = vec![vec![0; columns]; rows];
            for r in 0..rows {
                for c in 0..columns {
                    let above = if r > 0 { matrix[r - 1][c] } else { -20 };
                    let before = if c > 0 { matrix[r][c - 1] } else { -20 };
                    matrix[r][c] = above.max(before) + next(jump) as i32;
                }
            }
            let last = matrix[rows - 1][columns - 1];
            for target in -22..=last + 2 {
                let expected = matrix.iter().flatten().any(|&x| x == target);
                check(&matrix, target, expected);
            }
        }
    }
}
