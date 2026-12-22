//! Unapred, sa svim dobrim parovima: polje pamti sve dolaske od kojih
//! nijedan nije u svemu bolji od drugog. Vreme O(m · n · K).

use std::cmp::Reverse;

pub fn calculate_minimum_hp(dungeon: Vec<Vec<i32>>) -> i32 {
    let cols = dungeon[0].len();
    // Za svako polje reda iznad: parovi (zbir do sada, najniža tačka).
    // Uređeni su po zbiru naniže, pa najniža tačka u njima raste.
    let mut best: Vec<Vec<(i32, i32)>> = vec![Vec::new(); cols];
    // Pre starta: ništa nije ni dobijeno ni izgubljeno.
    best[0].push((0, 0));

    for row in &dungeon {
        let mut left: Vec<(i32, i32)> = Vec::new();
        for (cell, &value) in best.iter_mut().zip(row) {
            // Svi dolasci odozgo, pa svi sleva.
            let mut pairs = std::mem::take(cell);
            pairs.append(&mut left);
            for (sum, low) in &mut pairs {
                *sum += value;
                *low = (*low).min(*sum);
            }
            // Dva već uređena spiska sort spoji u jednom prolazu.
            pairs.sort_by_key(|&pair| Reverse(pair));
            // Ispred su samo dolasci sa bar tolikim zbirom. Ostaje onaj
            // ko bar u najnižoj tački nadmaši sve njih.
            let mut top = i32::MIN;
            pairs.retain(|&(_, low)| {
                let keep = low > top;
                top = top.max(low);
                keep
            });
            left.clone_from(&pairs);
            *cell = pairs;
        }
    }

    // Na cilju zbir više nije važan. Poslednji par ima najvišu najnižu
    // tačku, a početno zdravlje mora da je nadoknadi i ostavi 1.
    let &(_, low) = best[cols - 1].last().expect("put uvek postoji");
    1 - low
}
