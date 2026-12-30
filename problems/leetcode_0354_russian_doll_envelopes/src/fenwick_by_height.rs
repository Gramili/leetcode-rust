//! Fenvikovo stablo po visini: najviše koverti čija je spoljna niža od h.

/// Iste širine se prvo sve pročitaju, pa tek onda upišu.
pub fn max_envelopes(envelopes: Vec<Vec<i32>>) -> i32 {
    let mut sizes: Vec<(usize, usize)> = envelopes
        .iter()
        .map(|e| (e[0] as usize, e[1] as usize))
        .collect();
    sizes.sort_unstable();
    let highest = sizes.iter().map(|s| s.1).max().unwrap_or(0);

    // tree[i] pokriva visine od i - (najniži bit od i) + 1 do i
    let mut tree = vec![0; highest + 1];
    let mut most = 0;
    let mut counts = Vec::new();
    for same_width in sizes.chunk_by(|a, b| a.0 == b.0) {
        // čitanje: u stablu su još samo uže koverte
        counts.clear();
        for &(_, h) in same_width {
            let (mut i, mut inside) = (h - 1, 0);
            while i > 0 {
                inside = tree[i].max(inside);
                i &= i - 1; // skini najniži bit: sledeći deo ulevo
            }
            counts.push(inside + 1);
        }
        // upis: tek sada cela grupa sme da bude unutrašnja drugima
        for (&(_, h), &count) in same_width.iter().zip(&counts) {
            most = most.max(count);
            let mut i = h;
            while i <= highest {
                tree[i] = count.max(tree[i]);
                i += i & i.wrapping_neg(); // sledeći deo koji sadrži h
            }
        }
    }
    most
}
