//! Brojači: prvi tekst dodaje slova, a drugi ih troši.

/// `left[k]` je koliko je k-tog slova azbuke ostalo iz prvog teksta.
pub fn find_the_difference(s: String, t: String) -> char {
    let mut left = [0_u32; 26];
    for letter in s.bytes() {
        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25
        left[usize::from(letter - b'a')] += 1;
    }
    for letter in t.bytes() {
        let count = &mut left[usize::from(letter - b'a')];
        if *count == 0 {
            // u prvom tekstu ga nema toliko, dakle jedno je dodato
            return char::from(letter);
        }
        *count -= 1;
    }
    unreachable!("drugi tekst ima jedno slovo više")
}
