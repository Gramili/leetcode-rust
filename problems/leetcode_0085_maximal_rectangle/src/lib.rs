//! LeetCode 85: Maximal Rectangle.
//! https://leetcode.com/problems/maximal-rectangle/
//!
//! Data je tabela nula i jedinica. Vrati površinu najvećeg pravougaonika u
//! kom su samo jedinice.

pub mod brute_force;
pub mod column_bounds;
pub mod row_histograms;
pub mod row_widths;

pub type Solver = fn(Vec<Vec<char>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::maximal_rectangle),
    ("row_widths", row_widths::maximal_rectangle),
    ("column_bounds", column_bounds::maximal_rectangle),
    ("row_histograms", row_histograms::maximal_rectangle),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(rows: &[&str], expected: i32) {
        let matrix: Vec<Vec<char>> = rows.iter().map(|r| r.chars().collect()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(matrix.clone()), expected, "{name}: {rows:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&["10100", "10111", "11111", "10010"], 6);
        check(&["0"], 0);
        check(&["1"], 1);
    }

    #[test]
    fn single_row_or_column() {
        check(&["0110111"], 3);
        check(&["1", "1", "0", "1"], 2);
    }

    #[test]
    fn full_and_empty() {
        check(&["111", "111"], 6);
        check(&["000", "000"], 0);
    }

    /// Nula u redu prekida stubove, a red ispod kreće iz početka.
    #[test]
    fn gap_resets_columns() {
        check(&["111", "010", "111"], 3);
        check(&["0110", "1111", "1111", "0110"], 8);
        check(&["1101", "1101", "1111"], 6);
    }

    /// Najveća tabela koju zadatak dozvoljava. Gruba sila se preskače.
    #[test]
    fn largest_table() {
        let full = vec![vec!['1'; 200]; 200];
        let mut cross = full.clone();
        cross[100].fill('0');
        for row in &mut cross {
            row[50] = '0';
        }
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(full.clone()), 40_000, "{name}");
            assert_eq!(solve(cross.clone()), 149 * 100, "{name}");
        }
    }

    /// Sve tabele 3 × 4, i njima transponovane. Očekivano: svaki
    /// pravougaonik se proveri polje po polje.
    #[test]
    fn every_small_table() {
        for code in 0..1_u32 << 12 {
            for (rows, cols) in [(3, 4), (4, 3)] {
                let one = |r: usize, c: usize| code >> (r * cols + c) & 1 == 1;
                let mut expected = 0;
                for top in 0..rows {
                    for bottom in top..rows {
                        for left in 0..cols {
                            for right in left..cols {
                                if (top..=bottom).all(|r| (left..=right).all(|c| one(r, c))) {
                                    expected =
                                        expected.max((bottom - top + 1) * (right - left + 1));
                                }
                            }
                        }
                    }
                }
                let matrix: Vec<Vec<char>> = (0..rows)
                    .map(|r| {
                        (0..cols)
                            .map(|c| if one(r, c) { '1' } else { '0' })
                            .collect()
                    })
                    .collect();
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(matrix.clone()), expected as i32, "{name}: {matrix:?}");
                }
            }
        }
    }
}
