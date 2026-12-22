//! LeetCode 289: Game of Life.
//! https://leetcode.com/problems/game-of-life/
//!
//! Tabla m × n (do 25 × 25) živih (1) i mrtvih (0) polja prelazi u sledeće
//! stanje. Živo polje ostaje živo sa dva ili tri živa suseda, od osam, a
//! mrtvo oživi sa tačno tri. Sva polja se menjaju istovremeno, u mestu.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod bit_rows;
pub mod full_copy;
pub mod live_cells;
pub mod second_bit;

pub type Solver = fn(&mut Vec<Vec<i32>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("full_copy", full_copy::game_of_life),
    ("second_bit", second_bit::game_of_life),
    ("live_cells", live_cells::game_of_life),
    ("bit_rows", bit_rows::game_of_life),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn board(text: &str) -> Vec<Vec<i32>> {
        let row = |line: &str| line.bytes().map(|b| i32::from(b == b'1')).collect();
        text.split_whitespace().map(row).collect()
    }

    fn check(from: &[Vec<i32>], to: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            // `bit_rows` drži red u jednom u32
            if name == "bit_rows" && from[0].len() > 32 {
                continue;
            }
            let mut copy = from.to_vec();
            solve(&mut copy);
            assert_eq!(copy, to, "{name}: {from:?}");
        }
    }

    /// Pravila doslovno, sa osam pomeraja i posebnom novom tablom.
    fn slow(old: &[Vec<i32>]) -> Vec<Vec<i32>> {
        let at = |r: i32, c: i32| {
            let row = usize::try_from(r).ok().and_then(|r| old.get(r));
            let cell = usize::try_from(c).ok().and_then(|c| row?.get(c));
            cell.copied().unwrap_or(0)
        };
        let mut new = old.to_vec();
        for (r, row) in new.iter_mut().enumerate() {
            for (c, cell) in row.iter_mut().enumerate() {
                let mut count = 0;
                for (dr, dc) in [
                    (-1, -1),
                    (-1, 0),
                    (-1, 1),
                    (0, -1),
                    (0, 1),
                    (1, -1),
                    (1, 0),
                    (1, 1),
                ] {
                    count += at(r as i32 + dr, c as i32 + dc);
                }
                *cell = match (*cell, count) {
                    (1, 2 | 3) | (0, 3) => 1,
                    _ => 0,
                };
            }
        }
        new
    }

    #[test]
    fn leetcode_examples() {
        check(&board("010 001 111 000"), &board("000 101 011 010"));
        check(&board("11 10"), &board("11 11"));
    }

    #[test]
    fn known_shapes() {
        // blok miruje, treptaj se okreće, a polje samo umire
        check(&board("0000 0110 0110 0000"), &board("0000 0110 0110 0000"));
        check(&board("000 111 000"), &board("010 010 010"));
        check(&board("1"), &board("0"));
        check(&board("0"), &board("0"));
        check(&board("111"), &board("010"));
        check(&board("1 1 1"), &board("0 1 0"));
        // svi živi: osam suseda u sredini, tri u uglu
        check(&board("111 111 111"), &board("101 000 101"));
    }

    /// Svih 2^9 tabli 3 × 3: svaki broj suseda, i za živo i za mrtvo polje.
    #[test]
    fn every_neighbourhood() {
        for bits in 0..512 {
            let cell = |i: i32| bits >> i & 1;
            let from: Vec<Vec<i32>> = (0..3)
                .map(|r| (0..3).map(|c| cell(3 * r + c)).collect())
                .collect();
            check(&from, &slow(&from));
        }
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
        for i in 0..4_000 {
            // najveća tabla, 25 × 25, i puna širina u32
            let (rows, cols) = match i {
                0..100 => (25, 25),
                100..200 => (5, 32),
                200..220 => (40, 70),
                _ => (1 + below(9), 1 + below(9)),
            };
            let fill = 1 + below(10);
            let from: Vec<Vec<i32>> = (0..rows)
                .map(|_| (0..cols).map(|_| i32::from(below(10) < fill)).collect())
                .collect();
            check(&from, &slow(&from));
        }
        check(&vec![vec![1; 25]; 25], &slow(&vec![vec![1; 25]; 25]));
    }

    /// Jedrilica posle četiri koraka stoji jedno polje niže i desno.
    #[test]
    fn glider() {
        let start = board("010000 001000 111000 000000 000000 000000");
        let moved = board("000000 001000 000100 011100 000000 000000");
        for (name, solve) in SOLUTIONS {
            let mut now = start.clone();
            for _ in 0..4 {
                solve(&mut now);
            }
            assert_eq!(now, moved, "{name}");
        }
    }
}
