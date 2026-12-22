//! Jedan prolaz bez levog kraja: pamte se dva poslednja različita znaka
//! i dužina poslednjeg niza istih. Memorija O(1).

pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {
    // Poslednji znak i onaj drugi u prozoru. Nula znači „nema ga“:
    // tekst ima samo slova, pa se nula u njemu ne javlja.
    let (mut last, mut other) = (0u8, 0u8);
    // Dužina najdužeg ispravnog dela koji se završava ovde.
    let mut window = 0;
    // Koliko se puta last ponovio zaredom, na samom kraju.
    let mut run = 0;
    let mut best = 0;
    for byte in s.bytes() {
        let same = byte == last;
        // Znak iz para produžava prozor. Treći znak ostavlja od
        // prozora samo poslednji niz istih, plus sebe.
        window = if same || byte == other {
            window + 1
        } else {
            run + 1
        };
        // Isti znak produžava niz; drugačiji počinje nov niz, a
        // dosadašnji poslednji postaje onaj drugi.
        run = if same { run + 1 } else { 1 };
        other = if same { other } else { last };
        last = byte;
        best = best.max(window);
    }
    best
}
