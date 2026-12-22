//! Svaki red je tlo histograma; najveći pravougaonik u njemu nalazi stek.
//! Vreme O(m · n), dodatna memorija O(n). Ovo je izabrano rešenje.

pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {
    // Visina stuba u svakoj koloni: jedinice od tekućeg reda naviše.
    let mut heights = vec![0; matrix[0].len()];
    // Stek iz zadatka 84; pravi se jednom, a koristi za svaki red.
    let mut open: Vec<(usize, i32)> = Vec::with_capacity(heights.len() + 1);
    let mut best = 0;

    for row in &matrix {
        // Jedinica podiže stub za jedan, a nula ga ruši do tla.
        for (height, &cell) in heights.iter_mut().zip(row) {
            *height = if cell == '1' { *height + 1 } else { 0 };
        }

        // Najveći pravougaonik čije dno stoji baš na ovom redu. Zamišljen
        // stub visine 0 na kraju zatvara sve što je ostalo.
        for (i, h) in heights.iter().copied().chain([0]).enumerate() {
            let mut start = i;
            while let Some(&(from, height)) = open.last() {
                if height <= h {
                    break;
                }
                // Viši stub ne može dalje od i: širina mu je gotova.
                open.pop();
                best = best.max(height * (i - from) as i32);
                // Novi stub staje i tamo gde su bili viši od njega.
                start = from;
            }
            open.push((start, h));
        }
        // Ostale su samo visine 0; sledeći red počinje od praznog steka.
        open.clear();
    }
    best
}
