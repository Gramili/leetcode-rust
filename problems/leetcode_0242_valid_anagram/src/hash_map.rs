//! Heš mapa: brojač za svaki znak, ma kog pisma bio.

use std::collections::HashMap;

/// Prva reč puni brojače, druga ih prazni.
pub fn is_anagram(s: String, t: String) -> bool {
    // dužina je u bajtovima; anagrami je imaju istu u svakom pismu
    if s.len() != t.len() {
        return false;
    }
    let mut spare: HashMap<char, u32> = HashMap::new();
    for letter in s.chars() {
        *spare.entry(letter).or_default() += 1;
    }
    for letter in t.chars() {
        match spare.get_mut(&letter) {
            Some(count) if *count > 0 => *count -= 1,
            // takvog slova nema, ili ga više nema
            _ => return false,
        }
    }
    true
}
