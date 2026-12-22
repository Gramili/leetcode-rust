//! Poslednje mesto: slovo i reč moraju da su poslednji put viđeni zajedno.
//! Vreme O(n), dodatna memorija O(n), gde je n dužina teksta.

use std::collections::HashMap;

pub fn word_pattern(pattern: String, s: String) -> bool {
    let words: Vec<&str> = s.split(' ').collect();
    // Bez ovoga bi `zip` ćutke odbacio višak sa duže strane.
    if words.len() != pattern.len() {
        return false;
    }

    let mut letter_at = HashMap::new();
    let mut word_at = HashMap::new();
    for (i, (letter, word)) in pattern.bytes().zip(words).enumerate() {
        // `insert` upiše novo mesto, a vrati staro: `None` za novi ključ.
        let before = letter_at.insert(letter, i);
        // Oba nova, ili oba poslednji put na istom mestu.
        if before != word_at.insert(word, i) {
            return false;
        }
    }
    true
}
