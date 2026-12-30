//! Gomila samo za polja koja vire iz vode; potopljena idu na običan stek.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Potopljeno polje ima isti nivo kao ono sa kog se došlo, pa ne čeka red.
pub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (height_map.len(), height_map[0].len());
    // sve u jednom nizu, a mesto (r, c) je broj r * cols + c
    let height: Vec<i32> = height_map.into_iter().flatten().collect();
    let mut seen = vec![false; rows * cols];
    let mut border = BinaryHeap::new();
    for r in 0..rows {
        for c in 0..cols {
            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {
                let at = r * cols + c;
                seen[at] = true;
                border.push(Reverse((height[at], at as u32)));
            }
        }
    }
    let mut pool: Vec<u32> = Vec::new();
    let mut water = 0;
    while let Some(Reverse((level, start))) = border.pop() {
        pool.push(start);
        // isti nivo se razlije koliko može, bez ijednog pitanja gomili
        while let Some(at) = pool.pop() {
            let at = at as usize;
            let c = at % cols;
            // prvi član para kaže da li sused postoji
            let near = [
                (at >= cols, at.wrapping_sub(cols)),
                (at + cols < height.len(), at + cols),
                (c > 0, at.wrapping_sub(1)),
                (c + 1 < cols, at + 1),
            ];
            for (inside, to) in near {
                if !inside || seen[to] {
                    continue;
                }
                seen[to] = true;
                if height[to] <= level {
                    water += level - height[to];
                    pool.push(to as u32);
                } else {
                    border.push(Reverse((height[to], to as u32)));
                }
            }
        }
    }
    water
}
