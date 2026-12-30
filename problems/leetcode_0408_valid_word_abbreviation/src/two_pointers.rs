//! Dva pokazivača: broj samo pomeri mesto u reči, ništa se ne upisuje.
//! Vreme O(n), dodatna memorija O(1).

pub fn valid_word_abbreviation(word: String, abbr: String) -> bool {
    let word = word.as_bytes();
    // Koliko je slova reči potrošeno, bez broja koji se još čita.
    let mut at = 0;
    // Broj koji se upravo čita; nula znači da nijedan nije započet.
    let mut skip = 0;

    for c in abbr.bytes() {
        if c.is_ascii_digit() {
            if c == b'0' && skip == 0 {
                // Broj bi počeo nulom. U 10 je nula dozvoljena, jer je
                // tada skip već 1.
                return false;
            }
            skip = skip * 10 + usize::from(c - b'0');
            if skip > word.len() - at {
                // Sledeća cifra ga samo uvećava. Izlaz odmah ujedno ne
                // da broju da naraste preko granice tipa.
                return false;
            }
        } else {
            // Slovo zatvara broj: tek sada se skok izvrši.
            at += skip;
            skip = 0;
            // get za mesto iza kraja reči daje None, pa nema panike.
            if word.get(at) != Some(&c) {
                return false;
            }
            at += 1;
        }
    }
    // Broj na samom kraju nema slovo koje bi ga zatvorilo.
    at + skip == word.len()
}
