//! Od svakih vrata posebna pretraga u širinu, dokle god popravlja broj.

/// Vrata se obrađuju jedna po jedna; soba pamti najmanji broj do sada.
pub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {
    let (rows, cols) = (rooms.len(), rooms[0].len());
    let mut queue = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if rooms[r][c] != 0 {
                continue;
            }
            queue.clear();
            queue.push((r, c));
            let mut head = 0;
            while let Some(&(y, x)) = queue.get(head) {
                head += 1;
                let steps = rooms[y][x] + 1;
                let up = (y.wrapping_sub(1), x);
                let left = (y, x.wrapping_sub(1));
                for (y, x) in [up, (y + 1, x), left, (y, x + 1)] {
                    // Zid je -1 a vrata 0, pa ih isti uslov preskače.
                    if y < rows && x < cols && rooms[y][x] > steps {
                        rooms[y][x] = steps;
                        queue.push((y, x));
                    }
                }
            }
        }
    }
}
