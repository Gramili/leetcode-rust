//! LeetCode 361: Bomb Enemy.
//! https://leetcode.com/problems/bomb-enemy/
//!
//! Tabla od najviše 500 × 500 polja ima zidove `W`, neprijatelje `E` i
//! prazna polja `0`. Sa praznog polja se u sva četiri smera vidi do prvog
//! zida. Vrati najveći broj `E` koji se vidi sa jednog praznog polja.

pub mod brute_force;
pub mod column_close;
pub mod four_passes;
pub mod one_pass;

pub type Solution = fn(Vec<Vec<char>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::max_killed_enemies),
    ("four_passes", four_passes::max_killed_enemies),
    ("one_pass", one_pass::max_killed_enemies),
    ("column_close", column_close::max_killed_enemies),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn board(rows: &[&str]) -> Vec<Vec<char>> {
        rows.iter().map(|row| row.chars().collect()).collect()
    }

    fn check(rows: &[&str], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(board(rows)), expected, "{name}: {rows:?}");
        }
    }

    /// Nezavisan uzor: za svaki par (prazno polje, `E`) u istom redu ili
    /// koloni proveri da između njih nema zida.
    fn expected(grid: &[Vec<char>]) -> i32 {
        let cells = || (0..grid.len()).flat_map(|r| (0..grid[0].len()).map(move |c| (r, c)));
        let clear = |a: (usize, usize), b: (usize, usize)| {
            let (top, bottom) = (a.0.min(b.0), a.0.max(b.0));
            let (left, right) = (a.1.min(b.1), a.1.max(b.1));
            (top == bottom || left == right)
                && (top..=bottom).all(|r| (left..=right).all(|c| grid[r][c] != 'W'))
        };
        let count = |from| {
            cells()
                .filter(|&(r, c)| grid[r][c] == 'E' && clear(from, (r, c)))
                .count() as i32
        };
        let empty = cells().filter(|&(r, c)| grid[r][c] == '0');
        empty.map(count).max().unwrap_or(0)
    }

    #[test]
    fn leetcode_examples() {
        check(&["0E00", "E0WE", "0E00"], 3);
        check(&["WWW", "000", "EEE"], 1);
    }

    #[test]
    fn borders() {
        check(&["0"], 0);
        check(&["E"], 0);
        check(&["W"], 0);
        check(&["0E"], 1);
        check(&["E", "0", "E"], 2);
        check(&["E0EWE0"], 2);
        check(&["WWW", "WWW"], 0);
    }

    /// Nema praznog polja: ma koliko E bilo, odgovor je 0.
    #[test]
    fn no_empty_cell() {
        check(&["EEE", "EWE", "EEE"], 0);
        check(&["EEEE"], 0);
    }

    /// Najviše E se vidi sa polja na kom već stoji E, a ono ne sme.
    #[test]
    fn best_cross_is_taken() {
        check(&["0E0", "EEE", "0E0"], 2);
    }

    /// Zid zaustavlja u sredini, i ista kolona ima dve različite deonice.
    #[test]
    fn column_with_two_parts() {
        check(&["E", "0", "W", "E", "0", "E"], 2);
        check(&["E0", "00", "W0", "0E", "EE"], 3);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..20_000 {
            let (rows, cols) = (1 + below(7), 1 + below(7));
            let (walls, enemies) = (below(60), below(70));
            let mut cell = || match below(100) {
                x if x < walls => 'W',
                x if x < walls + enemies => 'E',
                _ => '0',
            };
            let grid: Vec<Vec<char>> = (0..rows)
                .map(|_| (0..cols).map(|_| cell()).collect())
                .collect();
            let answer = expected(&grid);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(grid.clone()), answer, "{name}: {grid:?}");
            }
        }
    }

    /// Najveća tabla, i najduži red i kolona.
    #[test]
    fn largest() {
        // jedno prazno polje usred samih E: vidi 499 + 499
        let mut grid = vec![vec!['E'; 500]; 500];
        grid[250][123] = '0';
        // jedan red i jedna kolona, sa praznim poljem na kraju
        let mut line = vec!['E'; 500];
        line[499] = '0';
        let column: Vec<Vec<char>> = line.iter().map(|&cell| vec![cell]).collect();
        // mešana tabla 500 × 500, sa zidom na svakih nekoliko polja
        let mixed: Vec<Vec<char>> = (0..500)
            .map(|r| {
                (0..500)
                    .map(|c| ['0', 'E', '0', 'W', 'E', '0', 'E'][(5 * r + 3 * c) % 7])
                    .collect()
            })
            .collect();
        let answer = brute_force::max_killed_enemies(mixed.clone());
        assert!(answer > 0);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.clone()), 998, "{name}");
            assert_eq!(solve(vec![line.clone()]), 499, "{name}: red");
            assert_eq!(solve(column.clone()), 499, "{name}: kolona");
            assert_eq!(solve(mixed.clone()), answer, "{name}: mešano");
        }
    }
}
