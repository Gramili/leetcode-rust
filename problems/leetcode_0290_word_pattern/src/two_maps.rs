//! Dve mape: od slova ka reči i od reči ka slovu.
//! Vreme O(n), dodatna memorija O(n), gde je n dužina teksta.

use std::collections::HashMap;

pub fn word_pattern(pattern: String, s: String) -> bool {
    let words: Vec<&str> = s.split(' ').collect();
    // Bez ovoga bi `zip` ćutke odbacio višak sa duže strane.
    if words.len() != pattern.len() {
        return false;
    }

    let mut word_of = HashMap::new();
    let mut letter_of = HashMap::new();
    for (letter, word) in pattern.bytes().zip(words) {
        // Ako para još nema, upiše se ovaj. U oba slučaja se vrati ono
        // što u mapi stoji, i to mora da bude današnji par.
        if *word_of.entry(letter).or_insert(word) != word {
            return false; // slovo već znači nešto drugo
        }
        if *letter_of.entry(word).or_insert(letter) != letter {
            return false; // reč već pripada drugom slovu
        }
    }
    true
}
