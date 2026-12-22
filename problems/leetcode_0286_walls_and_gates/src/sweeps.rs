//! Bez reda: tabela se prelazi napred pa nazad, dok se brojevi menjaju.

/// Svako polje pita dva suseda koja su u tom prolazu već obrađena.
pub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {
    // Broj preko suseda. Kao u32 je zid (-1) najveći mogući broj, a prazna
    // soba plus jedan je veća od prazne, pa nijedno ne pobeđuje u min.
    fn via(neighbour: i32) -> u32 {
        (neighbour as u32).saturating_add(1)
    }
    let (rows, cols) = (rooms.len(), rooms[0].len());
    let mut first = true;
    loop {
        // Napred: redovi nadole, polja nadesno. Pitaju se gore i levo.
        let mut changed = false;
        for r in 0..rows {
            for c in 0..cols {
                let old = rooms[r][c];
                if old > 0 {
                    let mut best = old as u32;
                    if r > 0 {
                        best = best.min(via(rooms[r - 1][c]));
                    }
                    if c > 0 {
                        best = best.min(via(rooms[r][c - 1]));
                    }
                    rooms[r][c] = best as i32;
                    changed |= best != old as u32;
                }
            }
        }
        // Prvi prolaz napred nije dovoljan ni kad ništa ne promeni.
        if !changed && !first {
            return;
        }
        first = false;
        // Nazad: isto, samo od poslednjeg polja, pa se pitaju dole i desno.
        changed = false;
        for r in (0..rows).rev() {
            for c in (0..cols).rev() {
                let old = rooms[r][c];
                if old > 0 {
                    let mut best = old as u32;
                    if r + 1 < rows {
                        best = best.min(via(rooms[r + 1][c]));
                    }
                    if c + 1 < cols {
                        best = best.min(via(rooms[r][c + 1]));
                    }
                    rooms[r][c] = best as i32;
                    changed |= best != old as u32;
                }
            }
        }
        if !changed {
            return;
        }
    }
}
