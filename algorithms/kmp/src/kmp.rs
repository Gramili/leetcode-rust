//! Knut-Moris-Prat: posle promašaja zadrži najduži početak reči koji je
//! i kraj pročitanog. Vreme O(n + m), dodatna memorija O(m).

pub fn find_all(text: &str, word: &str) -> Vec<usize> {
    let word = word.as_bytes();
    let mut found = Vec::new();
    // Prazna reč nema nijedno slovo za poređenje, pa nema ni pogodaka.
    if word.is_empty() {
        return found;
    }
    let border = borders(word);

    // Koliko slova reči se trenutno poklapa sa krajem pročitanog.
    let mut matched = 0;
    // Tekst ide samo napred: svaki bajt se iz njega uzme jednom.
    for (i, byte) in text.bytes().enumerate() {
        matched = advance(word, &border, matched, byte);
        if matched == word.len() {
            found.push(i + 1 - matched);
            // Kraj ovog pogotka može da bude početak sledećeg.
            matched = border[matched - 1];
        }
    }
    found
}

/// border[k]: dužina najdužeg početka reči koji je i kraj dela word[..=k],
/// a nije ceo taj deo. Pravi se istom pretragom, samo je tekst sama reč.
pub fn borders(word: &[u8]) -> Vec<usize> {
    // Od jednog slova ne ostaje ništa kad se ceo deo ne računa.
    let mut border = vec![0];
    let mut len = 0;
    // Kreće se od drugog slova, da reč ne bi našla samu sebe.
    for &byte in &word[1..] {
        len = advance(word, &border, len, byte);
        border.push(len);
    }
    border
}

/// Koliko se slova poklapa kad se pročita još jedan bajt.
fn advance(word: &[u8], border: &[usize], len: usize, byte: u8) -> usize {
    let mut len = len;
    // Dok sledeće slovo ne odgovara, reč klizi na sledeći kraći početak.
    while len > 0 && word[len] != byte {
        len = border[len - 1];
    }
    // Ili je slovo produžilo poklapanje, ili ni prvo ne odgovara.
    if word[len] == byte { len + 1 } else { 0 }
}
