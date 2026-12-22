//! Formula: odgovor je ostatak pri deljenju sa 9, samo sa 9 umesto nule.

/// Pomeranje za jedan pre deljenja, pa nazad posle njega.
pub fn add_digits(num: i32) -> i32 {
    // za nulu je -1 % 9 = -1, pa i ona izađe tačno: 0
    1 + (num - 1) % 9
}
