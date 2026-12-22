/// Najveći porast između dva susedna merenja, kao lanac iteratora.
pub fn max_jump(v: &[i64]) -> Option<i64> {
    // Svaki prozor je par suseda. Kraći niz nema nijedan prozor.
    v.windows(2)
        .map(|pair| pair[1] - pair[0])
        // Bez ijedne vrednosti najveća ne postoji, pa je None.
        .max()
}
