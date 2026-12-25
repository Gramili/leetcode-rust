//! Iz svakog praznog polja posebna pretraga u širinu, dok ne nađe sve
//! zgrade. Vreme O(m² · n²), memorija O(m · n).

pub fn shortest_distance(grid: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    let buildings = grid.iter().flatten().filter(|&&cell| cell == 1).count();
    // Redni broj pretrage koja je polje poslednja videla. Spisak se zato ne
    // briše pre svake nove pretrage.
    let mut seen = vec![0_u32; rows * cols];
    let mut round = 0;
    let mut queue = Vec::new();
    let mut best = i32::MAX;
    for r in 0..rows {
        for c in 0..cols {
            if grid[r][c] != 0 {
                continue;
            }
            round += 1;
            seen[r * cols + c] = round;
            queue.clear();
            queue.push((r, c, 0));
            let (mut head, mut found, mut total) = (0, 0, 0);
            while let Some(&(y, x, steps)) = queue.get(head) {
                head += 1;
                if grid[y][x] == 1 {
                    // Zgrada je cilj: sabere se, a kroz nju se ne prolazi.
                    found += 1;
                    total += steps;
                    if found == buildings {
                        best = best.min(total);
                        break;
                    }
                    continue;
                }
                let around = [
                    (y.wrapping_sub(1), x),
                    (y + 1, x),
                    (y, x.wrapping_sub(1)),
                    (y, x + 1),
                ];
                for (y, x) in around {
                    if y < rows && x < cols && grid[y][x] != 2 && seen[y * cols + x] != round {
                        seen[y * cols + x] = round;
                        queue.push((y, x, steps + 1));
                    }
                }
            }
        }
    }
    if best == i32::MAX { -1 } else { best }
}
