//! Tabela palindroma pa dinamičko programiranje: cuts[j] je najmanji broj
//! rezova za prvih j + 1 slova. Vreme O(n²), memorija O(n²).

pub fn min_cut(s: String) -> i32 {
    let bytes = s.as_bytes();
    let n = bytes.len();
    // pal[i][j]: da li je deo od i do j, oba uključena, palindrom.
    let mut pal = vec![vec![false; n]; n];
    let mut cuts = vec![0_i32; n];

    for j in 0..n {
        // Najgore: svako slovo posebno, j rezova.
        let mut best = j as i32;
        for i in 0..=j {
            // Unutrašnji deo [i + 1, j - 1] je upisan u koloni j - 1.
            if bytes[i] == bytes[j] && (j - i < 2 || pal[i + 1][j - 1]) {
                pal[i][j] = true;
                // Ceo prefiks je palindrom: nula rezova. Inače rez pre i.
                let here = if i == 0 { 0 } else { cuts[i - 1] + 1 };
                best = best.min(here);
            }
        }
        cuts[j] = best;
    }
    cuts[n - 1]
}
