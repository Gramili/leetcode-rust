//! Za svako slovo se pogleda mesto sa zamenjenim redom i kolonom.

/// Bez dodatne memorije. Mesto preko puta mora da postoji i da ima isto.
pub fn valid_word_square(words: Vec<String>) -> bool {
    words.iter().enumerate().all(|(i, word)| {
        word.bytes().enumerate().all(|(j, letter)| {
            // Reda j možda nema, a možda je kraći od i + 1 slova.
            let mirror = words.get(j).and_then(|row| row.as_bytes().get(i));
            mirror == Some(&letter)
        })
    })
}
