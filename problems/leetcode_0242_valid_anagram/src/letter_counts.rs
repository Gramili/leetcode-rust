//! Brojači: koliko puta se koje od 26 slova javlja, u svakoj reči.

/// Anagrami su tačno one reči čije su dve tabele iste.
pub fn is_anagram(s: String, t: String) -> bool {
    if s.len() != t.len() {
        return false;
    }
    let (mut in_s, mut in_t) = ([0_u32; 26], [0_u32; 26]);
    for (a, b) in s.bytes().zip(t.bytes()) {
        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25
        in_s[usize::from(a - b'a')] += 1;
        in_t[usize::from(b - b'a')] += 1;
    }
    // poredi svih 26 brojeva
    in_s == in_t
}
