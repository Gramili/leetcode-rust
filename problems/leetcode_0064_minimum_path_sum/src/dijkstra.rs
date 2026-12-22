//! Dajkstrin algoritam: uvek nastavi od polja do kog je najjeftinije stići.
//! Vreme O(m · n · log(m · n)), memorija O(m · n).

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn min_path_sum(grid: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    // Najmanji do sada nađen zbir do svakog polja.
    let mut best = vec![vec![i32::MAX; cols]; rows];
    best[0][0] = grid[0][0];
    // BinaryHeap daje najveći element, a Reverse okreće poređenje.
    let mut heap = BinaryHeap::from([Reverse((grid[0][0], 0, 0))]);

    while let Some(Reverse((sum, row, col))) = heap.pop() {
        // Brojevi nisu negativni, pa jeftiniji put do ovog polja više ne
        // može da se pojavi. Kad iz gomile izađe cilj, to je odgovor.
        if (row, col) == (rows - 1, cols - 1) {
            return sum;
        }
        // Zastareo zapis: u međuvremenu je nađen jeftiniji put dovde.
        if sum > best[row][col] {
            continue;
        }
        for (r, c) in [(row + 1, col), (row, col + 1)] {
            if r == rows || c == cols {
                continue;
            }
            let next = sum + grid[r][c];
            // U gomilu ide samo ono što popravlja dosadašnji zbir.
            if next < best[r][c] {
                best[r][c] = next;
                heap.push(Reverse((next, r, c)));
            }
        }
    }
    // Cilj je uvek dostižan, pa se dovde ne dolazi.
    unreachable!()
}
