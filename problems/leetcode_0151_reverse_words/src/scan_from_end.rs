//! Čitaj zdesna: nađi kraj i početak svake reči i odmah je prepiši u
//! rezultat. Vreme O(n), dodatna memorija samo za rezultat.

pub fn reverse_words(s: String) -> String {
    let bytes = s.as_bytes();
    let mut result = String::with_capacity(bytes.len());
    let mut end = bytes.len();
    while end > 0 {
        // Razmak desno od reči se samo preskoči.
        if bytes[end - 1] == b' ' {
            end -= 1;
            continue;
        }
        // Reč se širi ulevo do razmaka ili do početka teksta.
        let mut start = end - 1;
        while start > 0 && bytes[start - 1] != b' ' {
            start -= 1;
        }
        // Jedan razmak između reči, ali ne ispred prve.
        if !result.is_empty() {
            result.push(' ');
        }
        result.push_str(&s[start..end]);
        // Sledeća reč je levo od ove.
        end = start;
    }
    result
}
