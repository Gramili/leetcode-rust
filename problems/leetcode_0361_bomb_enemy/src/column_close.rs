//! Red po red: kolona pamti najbolje polje, a sabira se tek kod zida.
//! Vreme O(m · n), memorija O(n).

pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {
    // u deonici još nema praznog polja; zbir sa bilo čim ostaje negativan
    const NONE: i32 = i32::MIN / 2;

    let cols = grid[0].len();
    // za otvorenu deonicu svake kolone: koliko je E do sada prošlo,
    // i najveći broj iz reda među njenim praznim poljima
    let mut enemies = vec![0; cols];
    let mut top = vec![NONE; cols];
    let mut best = 0;
    for row in &grid {
        let mut start = 0;
        // delovi reda između zidova; deo sme da bude i prazan
        for part in row.split(|&cell| cell == 'W') {
            let end = start + part.len();
            let targets = part.iter().filter(|&&cell| cell == 'E');
            let hits = targets.count() as i32;
            let counts = &mut enemies[start..end];
            let highs = &mut top[start..end];
            let columns = part.iter().zip(counts).zip(highs);
            for ((&cell, count), high) in columns {
                // bez grananja po sadržaju: obe vrednosti se uvek upišu
                *count += i32::from(cell == 'E');
                *high = (*high).max(if cell == '0' { hits } else { NONE });
            }
            // iza dela je zid, osim na kraju reda: tu se kolona zatvara
            if end < cols {
                best = best.max(top[end] + enemies[end]);
                enemies[end] = 0;
                top[end] = NONE;
            }
            start = end + 1;
        }
    }
    // donja ivica zatvara sve što je ostalo otvoreno
    let open = top.iter().zip(&enemies).map(|(high, count)| high + count);
    open.fold(best, i32::max)
}
