//! Svako polje preuzima okeane od suseda koji nisu viši. Prolazi se
//! ponavljaju, čas napred, čas unazad, dok se nešto menja.
//! Vreme O(m² · n²) u najgorem slučaju, dodatna memorija O(m · n).

pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    const PACIFIC: u8 = 1;
    const ATLANTIC: u8 = 2;

    let (rows, cols) = (heights.len(), heights[0].len());
    // Tabela u jednom nizu, sa morem okolo. More ima visinu -1, dakle
    // niže je od svakog polja, i već zna koji je okean.
    let width = cols + 2;
    let mut height = vec![-1; (rows + 2) * width];
    let mut reach = vec![0; height.len()];
    for (r, row) in heights.iter().enumerate() {
        let left = (r + 1) * width;
        height[left + 1..=left + cols].copy_from_slice(row);
        reach[left] = PACIFIC;
        reach[left + cols + 1] = ATLANTIC;
    }
    reach[1..=cols].fill(PACIFIC);
    let below = (rows + 1) * width;
    reach[below + 1..=below + cols].fill(ATLANTIC);

    let mut forward = true;
    let mut changed = true;
    while changed {
        changed = false;
        for step in 0..rows * cols {
            // Isti redosled polja, od početka ili od kraja.
            let i = if forward {
                step
            } else {
                rows * cols - 1 - step
            };
            let at = (i / cols + 1) * width + i % cols + 1;
            let mut now = reach[at];
            for next in [at - width, at + width, at - 1, at + 1] {
                if height[next] <= height[at] {
                    now |= reach[next];
                }
            }
            if now != reach[at] {
                reach[at] = now;
                changed = true;
            }
        }
        forward = !forward;
    }

    let mut answer = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if reach[(r + 1) * width + c + 1] == PACIFIC | ATLANTIC {
                answer.push(vec![r as i32, c as i32]);
            }
        }
    }
    answer
}
