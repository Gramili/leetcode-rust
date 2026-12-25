//! Prepisivanje oznaka: na svakom polju piše broj njegovog ostrva. Kad se
//! dva ostrva spoje, manje dobije broj većeg, polje po polje.
//! Vreme O(m · n + k log k); memorija O(m · n).

pub fn num_islands2(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {
    const WATER: u32 = u32::MAX;
    let (rows, cols) = (m as usize, n as usize);
    // Za polje: broj njegovog ostrva. Za ostrvo: spisak njegovih polja.
    let mut label = vec![WATER; rows * cols];
    let mut cells: Vec<Vec<u32>> = Vec::new();
    let mut islands = 0;
    let mut answer = Vec::with_capacity(positions.len());
    for position in &positions {
        let (r, c) = (position[0] as usize, position[1] as usize);
        let here = r * cols + c;
        if label[here] == WATER {
            // Novo polje je najpre samo svoje ostrvo.
            islands += 1;
            label[here] = cells.len() as u32;
            cells.push(vec![here as u32]);
            for (exists, next) in [
                (r > 0, here.wrapping_sub(cols)),
                (r + 1 < rows, here + cols),
                (c > 0, here.wrapping_sub(1)),
                (c + 1 < cols, here + 1),
            ] {
                if !exists || label[next] == WATER || label[next] == label[here] {
                    continue;
                }
                let (a, b) = (label[here] as usize, label[next] as usize);
                // Prepisuje se manje ostrvo. Obrnuto bi jedno veliko
                // ostrvo moglo da se prepisuje posle svakog polja.
                let (big, small) = if cells[a].len() < cells[b].len() {
                    (b, a)
                } else {
                    (a, b)
                };
                let moved = std::mem::take(&mut cells[small]);
                for &cell in &moved {
                    label[cell as usize] = big as u32;
                }
                cells[big].extend(moved);
                islands -= 1;
            }
        }
        answer.push(islands);
    }
    answer
}
