//! Razlika zbirova: kodovi drugog teksta minus kodovi prvog.

/// Slova koja postoje u oba teksta se u razlici ponište.
pub fn find_the_difference(s: String, t: String) -> char {
    // kod slova je najviše 122, pa u u32 staje i 35 miliona slova
    let sum = |word: &str| word.bytes().map(u32::from).sum::<u32>();
    // ostatak je kod jednog slova, dakle sigurno staje u bajt
    char::from((sum(&t) - sum(&s)) as u8)
}
