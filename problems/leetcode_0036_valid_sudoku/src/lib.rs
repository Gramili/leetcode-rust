//! LeetCode 36: Valid Sudoku.
//! https://leetcode.com/problems/valid-sudoku/
//!
//! Tabla je 9 × 9, sa ciframa od 1 do 9 i tačkama na praznim poljima.
//! Vrati `true` ako se nijedna cifra ne ponavlja ni u jednom redu, koloni,
//! ni kvadratu 3 × 3. Ne pita se da li tabla može da se reši.

pub mod bitmask;
pub mod by_definition;
pub mod hash_set;
pub mod seen_tables;

pub type Solver = fn(Vec<Vec<char>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("by_definition", by_definition::is_valid_sudoku),
    ("hash_set", hash_set::is_valid_sudoku),
    ("seen_tables", seen_tables::is_valid_sudoku),
    ("bitmask", bitmask::is_valid_sudoku),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Tabla iz teksta: 81 znak, razmaci se preskaču.
    fn board(text: &str) -> Vec<Vec<char>> {
        let cells: Vec<char> = text.chars().filter(|c| !c.is_whitespace()).collect();
        assert_eq!(cells.len(), 81);
        cells.chunks(9).map(<[char]>::to_vec).collect()
    }

    fn check(board: &[Vec<char>], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(board.to_vec()), expected, "{name}: {board:?}");
        }
    }

    const FIRST: &str = "53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 \
                         7...2...6 .6....28. ...419..5 ....8..79";
    const FULL: &str = "534678912 672195348 198342567 859761423 426853791 \
                        713924856 961537284 287419635 345286179";

    #[test]
    fn examples() {
        check(&board(FIRST), true);
        // Drugi primer: prva petica je zamenjena osmicom.
        check(&board(&FIRST.replacen('5', "8", 1)), false);
    }

    #[test]
    fn empty_and_full() {
        check(&board(&".".repeat(81)), true);
        check(&board(FULL), true);
    }

    #[test]
    fn valid_but_unsolvable() {
        // U prvom redu nedostaje 9, ali je 9 već u poslednjoj koloni.
        let text = format!("12345678. ........9 {}", ".".repeat(63));
        check(&board(&text), true);
    }

    #[test]
    fn one_rule_broken() {
        let with = |cells: [(usize, usize); 2]| {
            let mut empty = board(&".".repeat(81));
            for (row, col) in cells {
                empty[row][col] = '7';
            }
            empty
        };
        check(&with([(4, 0), (4, 8)]), false); // samo red
        check(&with([(0, 4), (8, 4)]), false); // samo kolona
        check(&with([(6, 6), (8, 7)]), false); // samo kvadrat
        check(&with([(0, 0), (4, 4)]), true); // samo ista dijagonala
    }

    /// Svaki par istih cifara na svim mestima, pa nasumične table.
    #[test]
    fn against_definition() {
        for a in 0..81 {
            for b in 0..81 {
                let mut two = board(&".".repeat(81));
                two[a / 9][a % 9] = '9';
                two[b / 9][b % 9] = '9';
                let square = |at: usize| (at / 27, at % 9 / 3);
                let clash = a / 9 == b / 9 || a % 9 == b % 9 || square(a) == square(b);
                check(&two, a == b || !clash);
            }
        }
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 33) % limit
        };
        let mut valid = 0;
        for round in 0..20_000 {
            let mut cells = board(&".".repeat(81));
            for _ in 0..round % 14 {
                let at = next(81) as usize;
                cells[at / 9][at % 9] = char::from(b'1' + next(9) as u8);
            }
            // Broj različitih cifara u svakoj celini jednak je broju cifara.
            let unit = |cells: Vec<char>| {
                let mut digits: Vec<char> = cells.into_iter().filter(|&c| c != '.').collect();
                let count = digits.len();
                digits.sort_unstable();
                digits.dedup();
                digits.len() == count
            };
            let expected = (0..9).all(|u| {
                unit((0..9).map(|i| cells[u][i]).collect())
                    && unit((0..9).map(|i| cells[i][u]).collect())
                    && unit(
                        (0..9)
                            .map(|i| cells[u / 3 * 3 + i / 3][u % 3 * 3 + i % 3])
                            .collect(),
                    )
            });
            valid += usize::from(expected);
            check(&cells, expected);
        }
        assert!((2_000..18_000).contains(&valid));
    }
}
