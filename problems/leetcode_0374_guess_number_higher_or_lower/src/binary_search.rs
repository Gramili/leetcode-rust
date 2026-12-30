//! Polovljenje opsega u kom je zamišljeni broj. Ovo je izabrano rešenje.

/// Najviše ⌊log2 n⌋ poziva: 30 za najveće dozvoljeno n.
pub fn guess_number(n: i32, guess: impl Fn(i32) -> i32) -> i32 {
    // Zamišljeni broj je uvek između low i high, uključujući oba kraja.
    let (mut low, mut high) = (1, n);
    while low < high {
        // Zbir low i high može da ne stane u i32, a razlika uvek staje.
        let middle = low + (high - low) / 2;
        match guess(middle) {
            0 => return middle,
            // Minus znači da je zamišljeni broj MANJI od pitanog.
            -1 => high = middle - 1,
            // Jedinica: zamišljeni broj je veći, i traži se desno.
            _ => low = middle + 1,
        }
    }
    // Ostao je jedan broj, i on je odgovor i bez pitanja.
    low
}
