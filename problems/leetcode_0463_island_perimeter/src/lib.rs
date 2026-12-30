//! LeetCode 463: Island Perimeter.
//! https://leetcode.com/problems/island-perimeter/
//!
//! Mreža m × n ima kopno (1) i vodu (0). Sva kopna su jedno ostrvo,
//! povezano preko stranica, i u njemu nema jezera. Vrati obim ostrva;
//! stranica polja je duga 1. Strane mreže su od 1 do 100.

pub mod flood;
pub mod four_neighbors;
pub mod shared_edges;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("flood", flood::island_perimeter),
    ("four_neighbors", four_neighbors::island_perimeter),
    ("shared_edges", shared_edges::island_perimeter),
];

/// Nasumično ostrvo bez jezera: raste od jednog polja dok ima bar `cells`
/// polja, a zatim se voda koja nema izlaz na more zatrpa. `below(k)` daje
/// nasumičan broj manji od k.
pub fn grow(
    rows: usize,
    cols: usize,
    cells: usize,
    below: &mut impl FnMut(usize) -> usize,
) -> Vec<Vec<i32>> {
    let around = |(r, c): (usize, usize)| {
        [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ]
        .into_iter()
        .filter(move |&(y, x)| y < rows && x < cols)
    };
    let mut grid = vec![vec![0; cols]; rows];
    let mut edge = vec![(below(rows), below(cols))];
    let mut land = 0;
    while land < cells && !edge.is_empty() {
        let (r, c) = edge.swap_remove(below(edge.len()));
        if grid[r][c] == 0 {
            grid[r][c] = 1;
            land += 1;
            edge.extend(around((r, c)).filter(|&(y, x)| grid[y][x] == 0));
        }
    }
    // More je sva voda do koje se stiže sa ivice mreže.
    let border = |r: usize, c: usize| r == 0 || c == 0 || r + 1 == rows || c + 1 == cols;
    let mut sea = vec![vec![false; cols]; rows];
    for r in 0..rows {
        for c in 0..cols {
            if !border(r, c) || grid[r][c] == 1 || sea[r][c] {
                continue;
            }
            sea[r][c] = true;
            let mut stack = vec![(r, c)];
            while let Some(at) = stack.pop() {
                for (y, x) in around(at) {
                    if grid[y][x] == 0 && !sea[y][x] {
                        sea[y][x] = true;
                        stack.push((y, x));
                    }
                }
            }
        }
    }
    for (row, sea) in grid.iter_mut().zip(&sea) {
        for (cell, wet) in row.iter_mut().zip(sea) {
            *cell = i32::from(!wet);
        }
    }
    grid
}

#[cfg(test)]
mod tests {
    use super::*;

    fn island(rows: &[&str]) -> Vec<Vec<i32>> {
        let cell = |b: u8| i32::from(b == b'1');
        rows.iter().map(|r| r.bytes().map(cell).collect()).collect()
    }

    fn check(grid: &[Vec<i32>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.to_vec()), expected, "{name}: {grid:?}");
        }
    }

    /// Uzor drugim putem: mreža se okruži vodom, i broje se sve jedinične
    /// duži kod kojih je s jedne strane kopno, a s druge voda.
    fn expected(grid: &[Vec<i32>]) -> i32 {
        let (rows, cols) = (grid.len(), grid[0].len());
        let mut wide = vec![vec![0; cols + 2]; rows + 2];
        for r in 0..rows {
            wide[r + 1][1..=cols].copy_from_slice(&grid[r]);
        }
        let mut fence = 0;
        for r in 0..=rows {
            for c in 0..=cols {
                fence += wide[r][c] ^ wide[r + 1][c];
                fence += wide[r][c] ^ wide[r][c + 1];
            }
        }
        fence
    }

    #[test]
    fn leetcode_examples() {
        check(&island(&["0100", "1110", "0100", "1100"]), 16);
        check(&island(&["1"]), 4);
        check(&island(&["10"]), 4);
    }

    #[test]
    fn borders() {
        check(&island(&["11111"]), 12);
        check(&island(&["1", "1", "1"]), 8);
        check(&island(&["000", "010", "000"]), 4);
        check(&island(&["111", "111"]), 10);
        // Kraj jednog reda i početak narednog nisu susedi.
        check(&island(&["011", "110"]), 10);
        // Početni primer sa stranice.
        check(&island(&["1011", "1010", "1111", "0011"]), 22);
    }

    /// Mreže koje zadatak ne daje; stranica navodi baš ove brojeve.
    #[test]
    fn outside_guarantees() {
        let count = |rows: &[&str]| SOLUTIONS.map(|(_, solve)| solve(island(rows)));
        // Jezero: sva tri broje i unutrašnju obalu, 12 spolja i 4 unutra.
        assert_eq!(count(&["111", "101", "111"]), [16, 16, 16]);
        // Dva ostrva: obilazak vidi samo prvo.
        assert_eq!(count(&["101"]), [4, 8, 8]);
        // Bez kopna.
        assert_eq!(count(&["00", "00"]), [0, 0, 0]);
    }

    #[test]
    fn largest() {
        const N: usize = 100;
        check(&vec![vec![1; N]; N], 400);
        // Češalj: pun poslednji red i svaka druga kolona. Zubaca je 50.
        let comb: Vec<Vec<i32>> = (0..N)
            .map(|r| {
                (0..N)
                    .map(|c| i32::from(r == N - 1 || c % 2 == 0))
                    .collect()
            })
            .collect();
        let fence = expected(&comb);
        assert_eq!(fence, 10_102);
        check(&comb, fence);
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
        for _ in 0..5_000 {
            let (rows, cols) = (1 + below(9), 1 + below(9));
            let grid = grow(rows, cols, 1 + below(rows * cols), &mut below);
            check(&grid, expected(&grid));
        }
        for _ in 0..20 {
            let grid = grow(100, 100, 5_000, &mut below);
            check(&grid, expected(&grid));
        }
    }
}
