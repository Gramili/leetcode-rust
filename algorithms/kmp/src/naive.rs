//! Naivna pretraga: od svakog mesta u tekstu reč se poredi ispočetka.
//! Vreme O(n · m), bez dodatne memorije osim spiska pogodaka.

pub fn find_all(text: &str, word: &str) -> Vec<usize> {
    // Porede se bajtovi, pa su i mesta u bajtovima, kao kod str::find.
    let (text, word) = (text.as_bytes(), word.as_bytes());
    let mut found = Vec::new();
    // Prazna reč nema šta da pogodi. Za predugačku nema mesta, a razlika
    // dužina u petlji bi otišla ispod nule.
    if word.is_empty() || word.len() > text.len() {
        return found;
    }
    // Poslednje moguće mesto je ono sa kog reč staje tačno do kraja.
    for start in 0..=text.len() - word.len() {
        // Svaki krug kreće od nule: što je pročitano, zaboravljeno je.
        let mut matched = 0;
        while matched < word.len() && text[start + matched] == word[matched] {
            matched += 1;
        }
        if matched == word.len() {
            found.push(start);
        }
    }
    found
}
