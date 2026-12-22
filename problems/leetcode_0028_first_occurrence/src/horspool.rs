//! Horspul: gledaj poslednje slovo prozora i preskoči koliko ono dozvoli.
//! Vreme u najgorem slučaju O(m · n), dodatna memorija O(1).

pub fn str_str(haystack: String, needle: String) -> i32 {
    let (text, word) = (haystack.as_bytes(), needle.as_bytes());
    let m = word.len();

    // Za svako slovo: koliko je njegovo poslednje mesto u reči daleko od
    // kraja. Poslednje slovo reči se ne računa, jer bi dalo pomak 0.
    let mut shift = [m; 256];
    for (i, &byte) in word[..m - 1].iter().enumerate() {
        shift[usize::from(byte)] = m - 1 - i;
    }

    let mut start = 0;
    while let Some(window) = text.get(start..start + m) {
        if window == word {
            return start as i32;
        }
        // Slovo na kraju prozora mora da dođe ispod istog takvog u reči.
        // Ako ga reč nema, preskače se cela njena dužina.
        start += shift[usize::from(window[m - 1])];
    }
    -1
}
