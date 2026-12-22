//! Iz svake prazne sobe posebna pretraga u širinu, do prvih vrata.

/// Svaka soba traži svoja vrata od početka, kao da druge ne postoje.
pub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {
    const EMPTY: i32 = i32::MAX;
    let (rows, cols) = (rooms.len(), rooms[0].len());
    // U kojoj je pretrazi polje poslednji put viđeno. Tako se spisak
    // viđenih ne briše pre svake nove pretrage.
    let mut seen = vec![0_u32; rows * cols];
    let mut search = 0;
    let mut queue = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if rooms[r][c] != EMPTY {
                continue;
            }
            search += 1;
            seen[r * cols + c] = search;
            queue.clear();
            queue.push((r, c, 0));
            let mut head = 0;
            while let Some(&(y, x, steps)) = queue.get(head) {
                head += 1;
                if rooms[y][x] == 0 {
                    // red ide po udaljenosti, pa su prva vrata najbliža
                    rooms[r][c] = steps;
                    break;
                }
                let up = (y.wrapping_sub(1), x);
                let left = (y, x.wrapping_sub(1));
                for (y, x) in [up, (y + 1, x), left, (y, x + 1)] {
                    // Već upisan broj u sobi ne smeta: i kroz nju se ide.
                    if y < rows && x < cols && rooms[y][x] != -1 {
                        let mark = &mut seen[y * cols + x];
                        if *mark != search {
                            *mark = search;
                            queue.push((y, x, steps + 1));
                        }
                    }
                }
            }
        }
    }
}
