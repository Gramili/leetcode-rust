//! Brojanje ispočetka: posle svakog dodatog polja obiđe se cela mreža.
//! Vreme O(k · m · n); memorija O(m · n).

pub fn num_islands2(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {
    let (rows, cols) = (m as usize, n as usize);
    let mut land = vec![false; rows * cols];
    let mut answer = Vec::with_capacity(positions.len());
    for position in &positions {
        land[position[0] as usize * cols + position[1] as usize] = true;
        // Obilazak potapa kopno, pa radi na kopiji.
        let mut dry = land.clone();
        let mut islands = 0;
        let mut stack = Vec::new();
        for first in 0..dry.len() {
            if !dry[first] {
                continue;
            }
            // Prvo suvo polje je novo ostrvo, i odmah se potopi celo.
            islands += 1;
            dry[first] = false;
            stack.push(first);
            while let Some(at) = stack.pop() {
                let (r, c) = (at / cols, at % cols);
                for (exists, next) in [
                    (r > 0, at.wrapping_sub(cols)),
                    (r + 1 < rows, at + cols),
                    (c > 0, at.wrapping_sub(1)),
                    (c + 1 < cols, at + 1),
                ] {
                    if exists && dry[next] {
                        dry[next] = false;
                        stack.push(next);
                    }
                }
            }
        }
        answer.push(islands);
    }
    answer
}
