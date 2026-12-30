//! Od najnižeg polja ka najvišem: kad polje dođe na red, svi niži susedi
//! već imaju odgovor. Povezana polja iste visine obrađuju se zajedno.
//! Vreme O(m · n log(m · n)), dodatna memorija O(m · n).

pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    const PACIFIC: u8 = 1;
    const ATLANTIC: u8 = 2;
    const BOTH: u8 = PACIFIC | ATLANTIC;
    // Polje je uzeto u neku zaravan, pa se ne uzima ponovo.
    const TAKEN: u8 = 4;

    let (rows, cols) = (heights.len(), heights[0].len());
    // More okolo ima visinu -1 i već zna koji je okean.
    let width = cols + 2;
    let mut height = vec![-1; (rows + 2) * width];
    let mut reach = vec![0; height.len()];
    let mut order = Vec::with_capacity(rows * cols);
    for (r, row) in heights.iter().enumerate() {
        let left = (r + 1) * width;
        height[left + 1..=left + cols].copy_from_slice(row);
        reach[left] = PACIFIC;
        reach[left + cols + 1] = ATLANTIC;
        for (c, &h) in row.iter().enumerate() {
            // Visina u gornjoj polovini broja, mesto u donjoj.
            order.push((h as u64) << 32 | (left + c + 1) as u64);
        }
    }
    reach[1..=cols].fill(PACIFIC);
    let below = (rows + 1) * width;
    reach[below + 1..=below + cols].fill(ATLANTIC);

    order.sort_unstable();
    let mut plateau = Vec::new();
    for key in order {
        let first = key as u32 as usize;
        if reach[first] & TAKEN != 0 {
            continue;
        }
        // Cela zaravan: sva polja iste visine koja su povezana. Voda
        // među njima ide u oba smera, pa im je odgovor zajednički.
        plateau.clear();
        plateau.push(first);
        reach[first] = TAKEN;
        let mut found = 0;
        let mut i = 0;
        while i < plateau.len() {
            let at = plateau[i];
            i += 1;
            for next in [at - width, at + width, at - 1, at + 1] {
                if height[next] < height[at] {
                    found |= reach[next];
                } else if height[next] == height[at] && reach[next] == 0 {
                    reach[next] = TAKEN;
                    plateau.push(next);
                }
            }
        }
        for &at in &plateau {
            reach[at] |= found;
        }
    }

    let mut answer = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if reach[(r + 1) * width + c + 1] & BOTH == BOTH {
                answer.push(vec![r as i32, c as i32]);
            }
        }
    }
    answer
}
