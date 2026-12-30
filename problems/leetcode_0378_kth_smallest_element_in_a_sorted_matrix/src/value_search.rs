//! Pretraga po vrednosti: polovi raspon brojeva, a tabela samo prebrojava.

pub fn kth_smallest(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    // najmanji i najveći broj su u uglovima
    let mut low = matrix[0][0];
    let mut high = *matrix.last().and_then(|row| row.last()).unwrap();
    // traženi broj je između low i high, a oba su uvek brojevi iz tabele
    while low < high {
        // low + high ume da pređe i32, a kod negativnih se i loše zaokruži
        let middle = low + (high.abs_diff(low) / 2) as i32;

        // koliko brojeva nije veće od middle, i koji su mu najbliži
        let (mut width, mut total) = (matrix[0].len(), 0);
        let (mut below, mut above) = (low, high);
        for row in &matrix {
            // kolona koja je ovde prevelika ostaje prevelika i niže
            while width > 0 && row[width - 1] > middle {
                above = above.min(row[width - 1]);
                width -= 1;
            }
            if width == 0 {
                break; // ni u jednom redu ispod nema broja do middle
            }
            below = below.max(row[width - 1]);
            total += width;
        }

        // granica ne ide na middle, nego na najbliži broj koji postoji
        if total >= k as usize {
            high = below;
        } else {
            low = above;
        }
    }
    low
}
