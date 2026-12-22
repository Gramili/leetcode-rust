//! Stepen preko logaritma: x^n = e^(n · ln x).
//! Vreme O(1), dodatna memorija O(1), ali rezultat je samo približan.

pub fn my_pow(x: f64, n: i32) -> f64 {
    // Logaritam nule ne postoji, pa se x = 0 obradi posebno.
    if x == 0.0 {
        return match n {
            0 => 1.0,
            1.. => 0.0,
            _ => f64::INFINITY,
        };
    }

    // Logaritam postoji samo za pozitivne, pa se znak skloni.
    let size = (f64::from(n) * x.abs().ln()).exp();

    // Negativan broj na neparan stepen ostaje negativan.
    if x < 0.0 && n % 2 != 0 { -size } else { size }
}
