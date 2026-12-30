//! Tabela: koliko se najviše koverti slaže tako da je baš ova spolja.

use std::cmp::Reverse;

/// Uredi po širini, pa za svaku kovertu pregleda sve ranije.
pub fn max_envelopes(envelopes: Vec<Vec<i32>>) -> i32 {
    let mut sizes: Vec<(i32, i32)> = envelopes.iter().map(|e| (e[0], e[1])).collect();
    // šira nikad ne staje u užu, pa se unutrašnje nalaze samo ranije;
    // iste širine idu od najviše, pa je `<` na visini jedini uslov
    sizes.sort_unstable_by_key(|&(w, h)| (w, Reverse(h)));
    // visine u posebnom nizu, da se čitaju jedna za drugom
    let heights: Vec<i32> = sizes.into_iter().map(|(_, h)| h).collect();

    let mut counts: Vec<i32> = Vec::with_capacity(heights.len());
    for (i, &h) in heights.iter().enumerate() {
        let earlier = heights[..i].iter().zip(&counts);
        // najviše njih u nekoj koju ova prima; nula ako takve nema
        let inside = earlier.fold(0, |best, (&lower, &count)| {
            best.max(if lower < h { count } else { 0 })
        });
        counts.push(inside + 1);
    }
    // spoljna koverta ne mora da bude najšira od svih
    counts.into_iter().max().unwrap_or(0)
}
