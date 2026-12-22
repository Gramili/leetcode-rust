//! LeetCode 221: Maximal Square.
//! https://leetcode.com/problems/maximal-square/
//!
//! Mreža m × n ima znakove '0' i '1'. Nađi najveći kvadrat od samih
//! jedinica i vrati njegovu površinu. m i n su od 1 do 300.

pub mod bit_rows;
pub mod brute_force;
pub mod dp_table;
pub mod one_row;

pub type Solver = fn(Vec<Vec<char>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::maximal_square),
    ("dp_table", dp_table::maximal_square),
    ("one_row", one_row::maximal_square),
    ("bit_rows", bit_rows::maximal_square),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<char>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(matrix.to_vec()), expected, "{name}");
        }
    }

    fn check_rows(rows: &[&str], expected: i32) {
        let matrix: Vec<Vec<char>> = rows.iter().map(|r| r.chars().collect()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(matrix.clone()), expected, "{name}: {rows:?}");
        }
    }

    /// Provera bez ijednog od četiri rešenja: broj jedinica u svakom
    /// kvadratu se čita iz dvodimenzionih prefiksnih zbirova.
    fn reference(matrix: &[Vec<char>]) -> i32 {
        let (rows, cols) = (matrix.len(), matrix[0].len());
        let mut sum = vec![vec![0usize; cols + 1]; rows + 1];
        for r in 0..rows {
            for c in 0..cols {
                let one = usize::from(matrix[r][c] == '1');
                sum[r + 1][c + 1] = one + sum[r][c + 1] + sum[r + 1][c] - sum[r][c];
            }
        }
        let full = |k: usize| {
            (k..=rows).any(|r| {
                (k..=cols)
                    .any(|c| sum[r][c] + sum[r - k][c - k] - sum[r - k][c] - sum[r][c - k] == k * k)
            })
        };
        let side = (1..=rows.min(cols)).take_while(|&k| full(k)).count();
        (side * side) as i32
    }

    #[test]
    fn leetcode_examples() {
        check_rows(&["10100", "10111", "11111", "10010"], 4);
        check_rows(&["01", "10"], 1);
        check_rows(&["0"], 0);
    }

    #[test]
    fn small_and_tricky() {
        check_rows(&["1"], 1);
        check_rows(&["1111111"], 1);
        check_rows(&["1", "1", "1"], 1);
        // Početni primer: pravougaonik 3 × 4 je veći, ali nije kvadrat.
        check_rows(&["011110", "111110", "111111", "001111"], 9);
        // Nula samo u uglu: gore i levo su po 2, a kvadrata strane 3 nema.
        check_rows(&["011", "111", "111"], 4);
        // Nula u sredini.
        check_rows(&["11111", "11111", "11011", "11111", "11111"], 4);
        // Dva jednaka kvadrata koji se dodiruju uglom.
        check_rows(&["1100", "1100", "0011", "0011"], 4);
    }

    /// Kvadrat koji prelazi granicu između dve reči od po 64 bita, i strane
    /// oko stepena dvojke, gde se menja pravac traženja.
    #[test]
    fn squares_across_word_borders() {
        for side in [1, 2, 3, 4, 5, 7, 8, 9, 31, 32, 33, 63, 64, 65, 66] {
            for from in [0, 1, 40, 62, 63, 64, 65, 130] {
                let mut matrix = vec![vec!['0'; 200]; side + 1];
                for row in &mut matrix[..side] {
                    row[from..from + side].fill('1');
                }
                let expected = (side * side) as i32;
                for (name, solve) in SOLUTIONS {
                    let found = solve(matrix.clone());
                    assert_eq!(found, expected, "{name}: {side} od {from}");
                }
            }
        }
    }

    #[test]
    fn largest_grids() {
        check(&vec![vec!['0'; 300]; 300], 0);
        check(&vec![vec!['1'; 1]; 300], 1);
        check(&vec![vec!['1'; 300]; 1], 1);
        check(&vec![vec!['1'; 300]; 100], 10_000);
        // Na punoj i skoro punoj mreži gruba sila bez optimizacija radi
        // skoro minut, pa ovde proverava samo ostala tri.
        let full = vec![vec!['1'; 300]; 300];
        // Nula tačno u sredini: najveći kvadrat je strane 150.
        let mut holed = full.clone();
        holed[150][150] = '0';
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(full.clone()), 90_000, "{name}");
                assert_eq!(solve(holed.clone()), 22_500, "{name}");
            }
        }
    }

    #[test]
    fn random_against_reference() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..3_000 {
            // Povremeno i preko 64 kolone, da se pređe u drugu reč.
            let widest = if round % 10 == 0 { 150 } else { 12 };
            let (rows, cols) = (1 + next(12), 1 + next(widest));
            let zeros = 2 + next(30);
            let matrix: Vec<Vec<char>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| if next(zeros) == 0 { '0' } else { '1' })
                        .collect()
                })
                .collect();
            check(&matrix, reference(&matrix));
        }
    }
}
