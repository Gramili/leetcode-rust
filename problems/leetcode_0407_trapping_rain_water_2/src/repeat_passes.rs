//! Nivo vode se spušta prolaz za prolazom, dok se nešto menja.

/// Kreće od previše vode, pa svako polje pusti višak ka najnižem susedu.
pub fn trap_rain_water(height_map: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (height_map.len(), height_map[0].len());
    if rows < 3 || cols < 3 {
        return 0; // svako polje je na ivici
    }
    let mut level = height_map.clone();
    for row in &mut level[1..rows - 1] {
        // unutra voda „do neba“, a na ivici je nivo sama visina
        row[1..cols - 1].fill(i32::MAX);
    }
    let mut changed = true;
    let mut forward = true;
    while changed {
        changed = false;
        for i in 1..rows - 1 {
            // naizmenično: napred, pa unazad, da promena brže stigne
            let r = if forward { i } else { rows - 1 - i };
            for j in 1..cols - 1 {
                let c = if forward { j } else { cols - 1 - j };
                let low = level[r - 1][c]
                    .min(level[r + 1][c])
                    .min(level[r][c - 1])
                    .min(level[r][c + 1]);
                // voda ne pada ispod dna
                let next = low.max(height_map[r][c]);
                if next < level[r][c] {
                    level[r][c] = next;
                    changed = true;
                }
            }
        }
        forward = !forward;
    }
    let cells = level.iter().flatten().zip(height_map.iter().flatten());
    cells.map(|(top, bottom)| top - bottom).sum()
}
