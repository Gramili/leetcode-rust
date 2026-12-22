//! Polovljenje opsega u kom je granica. Ovo je izabrano rešenje.

/// Najviše ⌈log2 n⌉ poziva: 31 za najveće dozvoljeno n.
pub fn first_bad_version(n: i32, is_bad_version: impl Fn(i32) -> bool) -> i32 {
    // Prva neispravna je uvek između low i high, uključujući oba kraja.
    let (mut low, mut high) = (1, n);
    while low < high {
        // Zbir low i high može da ne stane u i32, a razlika uvek staje.
        let middle = low + (high - low) / 2;
        if is_bad_version(middle) {
            // Neispravna je, ali možda nije prva: ostaje u opsegu.
            high = middle;
        } else {
            // Ispravna je, pa su takve i sve pre nje.
            low = middle + 1;
        }
    }
    low
}
