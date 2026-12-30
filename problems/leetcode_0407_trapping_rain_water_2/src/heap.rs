//! Od ivice ka unutra: najniže polje na granici je uvek konačno.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Dijkstra u kom je dužina puta njegova najviša prepreka.
pub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (height_map.len(), height_map[0].len());
    let mut seen = vec![vec![false; cols]; rows];
    let mut border = BinaryHeap::new();
    for r in 0..rows {
        for c in 0..cols {
            // sa ivice voda otiče, pa je tu nivo jednak visini
            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {
                seen[r][c] = true;
                border.push(Reverse((height_map[r][c], r, c)));
            }
        }
    }
    let mut water = 0;
    while let Some(Reverse((level, r, c))) = border.pop() {
        let near = [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ];
        for (y, x) in near {
            if y >= rows || x >= cols || seen[y][x] {
                continue;
            }
            seen[y][x] = true;
            let height = height_map[y][x];
            // niže od nivoa je pod vodom, a više samo podiže prepreku
            water += (level - height).max(0);
            border.push(Reverse((level.max(height), y, x)));
        }
    }
    water
}
