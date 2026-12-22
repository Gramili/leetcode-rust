//! LeetCode 200: Number of Islands.
//! https://leetcode.com/problems/number-of-islands/
//!
//! Mreža m × n ima polja '1' (kopno) i '0' (voda). Ostrvo je kopno povezano
//! gore, dole, levo i desno. Vrati broj ostrva. m i n su od 1 do 300.

pub mod flood;
pub mod two_rows;
pub mod union_find;

pub type Solver = fn(Vec<Vec<char>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("flood", flood::num_islands),
    ("union_find", union_find::num_islands),
    ("two_rows", two_rows::num_islands),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(grid: &[Vec<char>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.to_vec()), expected, "{name}");
        }
    }

    fn check_rows(rows: &[&str], expected: i32) {
        let grid: Vec<Vec<char>> = rows.iter().map(|r| r.chars().collect()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.clone()), expected, "{name}: {rows:?}");
        }
    }

    /// Provera bez ijednog od tri rešenja: manja oznaka se širi prelaskom
    /// preko cele mreže dok se išta menja, pa se prebroje preostale.
    fn reference(grid: &[Vec<char>]) -> i32 {
        let cols = grid[0].len();
        let land = |i: usize| grid[i / cols][i % cols] == '1';
        let mut label: Vec<usize> = (0..grid.len() * cols).collect();
        loop {
            let mut changed = false;
            for i in (0..label.len()).filter(|&i| land(i)) {
                for j in [i + cols, i + 1] {
                    // Desni sused postoji samo u istom redu.
                    let exists = j < label.len() && (j == i + cols || j % cols != 0);
                    if exists && land(j) && label[i] != label[j] {
                        let low = label[i].min(label[j]);
                        (label[i], label[j]) = (low, low);
                        changed = true;
                    }
                }
            }
            if !changed {
                let own = |&i: &usize| land(i) && label[i] == i;
                return (0..label.len()).filter(own).count() as i32;
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check_rows(&["11110", "11010", "11000", "00000"], 1);
        check_rows(&["11000", "11000", "00100", "00011"], 3);
    }

    #[test]
    fn small_and_tricky() {
        check_rows(&["0"], 0);
        check_rows(&["1"], 1);
        check_rows(&["10110111"], 3);
        check_rows(&["1", "1", "0", "1"], 2);
        // Dodir uglom nije veza.
        check_rows(&["101", "010", "101"], 5);
        // Početni primer sa stranice.
        check_rows(&["101001", "111010", "000110", "100110"], 4);
        // Krakovi koji se spoje tek u poslednjem redu.
        check_rows(&["10101", "10101", "11111"], 1);
        // Prsten, i ostrvo usred jezera.
        check_rows(&["11111", "10001", "10101", "10001", "11111"], 2);
        // Spirala: dva kraja istog puta su jedan pored drugog.
        check_rows(&["111111", "000001", "111101", "100001", "111111"], 1);
    }

    #[test]
    fn largest_grids() {
        let make = |land: fn(usize, usize) -> bool| -> Vec<Vec<char>> {
            let cell = |r, c| if land(r, c) { '1' } else { '0' };
            (0..300)
                .map(|r| (0..300).map(|c| cell(r, c)).collect())
                .collect()
        };
        check(&make(|_, _| true), 1);
        check(&make(|_, _| false), 0);
        // Šahovska tabla: najviše ostrva što može.
        check(&make(|r, c| (r + c) % 2 == 0), 45_000);
        // Češalj sa 150 zubaca, spojenih tek u poslednjem redu.
        check(&make(|r, c| c % 2 == 0 || r == 299), 1);
        // Zmija: jedan put od oko 45.000 polja.
        check(
            &make(|r, c| r % 2 == 0 || c == if r % 4 == 1 { 299 } else { 0 }),
            1,
        );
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
        for _ in 0..4_000 {
            let (rows, cols, land) = (1 + next(9), 1 + next(9), 1 + next(9));
            let mut cell = || if next(10) < land { '1' } else { '0' };
            let grid: Vec<Vec<char>> = (0..rows)
                .map(|_| (0..cols).map(|_| cell()).collect())
                .collect();
            check(&grid, reference(&grid));
        }
    }
}
