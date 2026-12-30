//! Uredi po širini, pa najduži rastući podniz visina, uz binarnu pretragu.

use std::cmp::Reverse;

/// Za svaki broj složenih koverti pamti najnižu moguću spoljnu.
pub fn max_envelopes(envelopes: Vec<Vec<i32>>) -> i32 {
    let mut sizes: Vec<(i32, Reverse<i32>)> =
        envelopes.iter().map(|e| (e[0], Reverse(e[1]))).collect();
    // širina raste, a pri istoj širini visina opada: tako rastući
    // podniz visina ne može da uzme dve koverte iste širine
    sizes.sort_unstable();

    // tails[k] je najniža spoljna među svim slaganjima od k + 1 koverte
    let mut tails: Vec<i32> = Vec::with_capacity(sizes.len());
    for (_, Reverse(h)) in sizes {
        // koliko repova je strogo niže: toliko koverti staje u ovu
        let at = tails.partition_point(|&tail| tail < h);
        if at == tails.len() {
            // prima i najveće slaganje do sada
            tails.push(h);
        } else {
            // isto toliko koverti, a spoljna nije viša nego pre
            tails[at] = h;
        }
    }
    tails.len() as i32
}
