//! Razvijanje: skraćenica postane obrazac pune dužine, pa se poredi sa reči.
//! Vreme O(n), dodatna memorija O(n).

pub fn valid_word_abbreviation(word: String, abbr: String) -> bool {
    // Jedan znak za svako slovo reči; '?' stoji umesto preskočenog.
    let mut pattern: Vec<u8> = Vec::with_capacity(word.len());
    let mut rest = abbr.bytes().peekable();
    while let Some(c) = rest.next() {
        if !c.is_ascii_digit() {
            pattern.push(c);
            continue;
        }
        if c == b'0' {
            // Broj ne sme da počne nulom, a ni da bude nula.
            return false;
        }
        let mut hidden = usize::from(c - b'0');
        while let Some(d) = rest.next_if(u8::is_ascii_digit) {
            // Ogroman broj ostaje na najvećoj vrednosti, ne prelije se.
            hidden = hidden.saturating_mul(10);
            hidden = hidden.saturating_add(usize::from(d - b'0'));
        }
        // Provera ide pre upisa. Inače bi kratka skraćenica mogla da
        // zatraži gigabajte memorije.
        if hidden > word.len().saturating_sub(pattern.len()) {
            return false;
        }
        pattern.resize(pattern.len() + hidden, b'?');
    }

    // zip staje kod kraćeg, pa dužina mora da se uporedi posebno.
    let mut pairs = pattern.iter().zip(word.as_bytes());
    pattern.len() == word.len() && pairs.all(|(p, w)| *p == b'?' || p == w)
}
