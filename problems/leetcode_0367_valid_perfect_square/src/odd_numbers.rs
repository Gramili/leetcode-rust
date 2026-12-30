//! Oduzimanje neparnih brojeva: 1 + 3 + 5 + ... je uvek pun kvadrat.
//! Vreme O(√n), dodatna memorija O(1).

pub fn is_perfect_square(num: i32) -> bool {
    // Koliko pločica još nije složeno u kvadrat.
    let mut rest = num;
    // Od kvadrata k x k do sledećeg fali tačno 2k + 1 pločica.
    let mut layer = 1;

    while rest > 0 {
        rest -= layer;
        layer += 2;
    }

    // Nula: poslednji sloj je popunjen do kraja. Manje od nule: nije.
    rest == 0
}
