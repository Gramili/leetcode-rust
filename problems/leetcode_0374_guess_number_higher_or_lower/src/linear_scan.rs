//! Redom od jedinice, dok se ne naiđe na zamišljeni broj.

/// Pita 1, 2, 3...; smer odgovora ne koristi, gleda samo da li je nula.
pub fn guess_number(n: i32, guess: impl Fn(i32) -> i32) -> i32 {
    for number in 1..n {
        if guess(number) == 0 {
            return number;
        }
    }
    // Broj sigurno postoji, pa za poslednji ne treba ni pitati.
    n
}
