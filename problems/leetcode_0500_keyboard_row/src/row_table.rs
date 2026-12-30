//! Tabela slovo -> red: svako slovo mora da bude u redu prvog.

/// Vreme O(L), gde je L ukupan broj slova; staje se na prvom stranom.
pub fn find_words(mut words: Vec<String>) -> Vec<String> {
    // red tastature za svako slovo, od a do z; gornji red je 0
    const ROW: [u8; 26] = [
        1, 2, 2, 1, 0, 1, 1, 1, 0, 1, 1, 1, 2, // a do m
        2, 0, 0, 0, 0, 1, 0, 0, 2, 0, 2, 0, 2, // n do z
    ];
    let row = |b: u8| ROW[(b.to_ascii_lowercase() - b'a') as usize];

    // reči koje ne prolaze ispadaju, ostale ostaju istim redom
    words.retain(|word| {
        let first = row(word.as_bytes()[0]);
        word.bytes().all(|b| row(b) == first)
    });
    words
}
