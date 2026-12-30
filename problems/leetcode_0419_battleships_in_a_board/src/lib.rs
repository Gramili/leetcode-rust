//! LeetCode 419: Battleships in a Board.
//! https://leetcode.com/problems/battleships-in-a-board/
//!
//! Na tabli m × n je 'X' deo broda, a '.' prazno polje. Svaki brod je prav,
//! vodoravan ili uspravan, i dva broda se nigde ne dodiruju stranicom.
//! Vrati broj brodova. Strane su od 1 do 200. Dodatno pitanje: jedan
//! prolaz, O(1) memorije i bez menjanja table.

pub mod cells_minus_links;
pub mod flood_seen;
pub mod ship_starts;
pub mod sink;

pub type Solver = fn(Vec<Vec<char>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("flood_seen", flood_seen::count_battleships),
    ("sink", sink::count_battleships),
    ("cells_minus_links", cells_minus_links::count_battleships),
    ("ship_starts", ship_starts::count_battleships),
];

/// Tabla sa nasumično postavljenim brodovima, i koliko ih je stalo. Broj se
/// zna iz postavljanja, pa ne zavisi ni od jednog rešenja. `below(k)` daje
/// nasumičan broj manji od k; `longest` je najveća dužina broda.
pub fn fleet(
    rows: usize,
    cols: usize,
    tries: usize,
    longest: usize,
    below: &mut impl FnMut(usize) -> usize,
) -> (Vec<Vec<char>>, i32) {
    let mut board = vec![vec!['.'; cols]; rows];
    let mut ships = 0;
    for _ in 0..tries {
        let (r, c, long) = (below(rows), below(cols), 1 + below(longest));
        let (dr, dc) = if below(2) == 0 { (0, 1) } else { (1, 0) };
        let (last_r, last_c) = (r + dr * (long - 1), c + dc * (long - 1));
        if last_r >= rows || last_c >= cols {
            continue;
        }
        let cells = || (0..long).map(move |i| (r + dr * i, c + dc * i));
        let free = |(y, x): (usize, usize)| {
            [
                (y, x),
                (y.wrapping_sub(1), x),
                (y + 1, x),
                (y, x.wrapping_sub(1)),
                (y, x + 1),
            ]
            .iter()
            .all(|&(a, b)| board.get(a).and_then(|row| row.get(b)) != Some(&'X'))
        };
        if cells().all(free) {
            for (y, x) in cells() {
                board[y][x] = 'X';
            }
            ships += 1;
        }
    }
    (board, ships)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn board(rows: &[&str]) -> Vec<Vec<char>> {
        rows.iter().map(|row| row.chars().collect()).collect()
    }

    fn check(input: &[Vec<char>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(input.to_vec()), expected, "{name}: {input:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&board(&["X..X", "...X", "...X"]), 2);
        check(&board(&["."]), 0);
    }

    #[test]
    fn borders() {
        check(&board(&["X"]), 1);
        check(&board(&["XXXX"]), 1);
        check(&board(&["X.XX.X"]), 3);
        check(&board(&["X", "X", ".", "X"]), 2);
        check(&board(&["...", "..."]), 0);
        // Kraj jednog reda i početak narednog nisu susedi.
        check(&board(&["..X", "X.."]), 2);
        // Dodir uglom ne spaja brodove.
        check(&board(&["XX.", "..X", "XX."]), 3);
        // Početni primer sa stranice.
        check(
            &board(&["X.XXX.X", "X.....X", "X..X..X", "..X....", "XX..XXX"]),
            7,
        );
    }

    /// Oblici koje zadatak ne dozvoljava. Na njima se vidi šta koje
    /// rešenje zaista broji.
    #[test]
    fn forbidden_shapes() {
        let count = |rows: &[&str]| SOLUTIONS.map(|(_, solve)| solve(board(rows)));
        // Redom: obilazak, brisanje, polja manje dodiri, počeci.
        assert_eq!(count(&[".X", "XX"]), [1, 2, 1, 2]);
        assert_eq!(count(&["XX", "X."]), [1, 1, 1, 1]);
        assert_eq!(count(&["XX", "XX"]), [1, 2, 0, 1]);
        assert_eq!(count(&["XXX", "X.X", "XXX"]), [1, 3, 0, 1]);
    }

    #[test]
    fn largest() {
        const N: usize = 200;
        let make = |ship: fn(usize, usize) -> bool| -> Vec<Vec<char>> {
            let cell = |r, c| if ship(r, c) { 'X' } else { '.' };
            (0..N)
                .map(|r| (0..N).map(|c| cell(r, c)).collect())
                .collect()
        };
        check(&make(|_, _| false), 0);
        // Svaki drugi red, odnosno kolona, jedan je dugačak brod.
        check(&make(|r, _| r % 2 == 0), 100);
        check(&make(|_, c| c % 2 == 0), 100);
        // Šahovska tabla: najviše brodova što može da stane.
        check(&make(|r, c| (r + c) % 2 == 0), 20_000);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..4_000 {
            let (rows, cols) = (1 + below(9), 1 + below(9));
            let (tries, longest) = (below(40), 1 + below(6));
            let (input, ships) = fleet(rows, cols, tries, longest, &mut below);
            check(&input, ships);
        }
        let (input, ships) = fleet(200, 200, 20_000, 9, &mut below);
        assert!(ships > 1_000);
        check(&input, ships);
    }
}
