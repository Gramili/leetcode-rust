//! Tabela: najbolji proizvod za svaki broj do n, od manjih ka većim.

/// Za svaki broj proba svaki prvi deo; ostatak je već rešen.
pub fn integer_break(n: i32) -> i32 {
    let n = n as usize;
    // best[i] je najveći proizvod kad se i podeli na bar dva dela;
    // jedinica ne može da se podeli, pa njeno polje ostaje 0
    let mut best = vec![0; n + 1];
    for i in 2..=n {
        for first in 1..i {
            let rest = i - first;
            // ostatak sme da ostane ceo, ili da se deli dalje
            let product = first as i32 * best[rest].max(rest as i32);
            best[i] = best[i].max(product);
        }
    }
    best[n]
}
