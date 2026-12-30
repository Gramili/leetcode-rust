//! Skup slova koja čekaju par: svaki sastavljen par daje dva mesta.
//! Vreme O(n), dodatna memorija O(σ), gde je σ broj različitih slova.

use std::collections::HashSet;

pub fn longest_palindrome(s: String) -> i32 {
    // Slova koja su se do sada javila neparan broj puta.
    let mut waiting = HashSet::new();
    let mut length = 0;
    for letter in s.chars() {
        // remove vraća true samo ako je slovo čekalo.
        if waiting.remove(&letter) {
            // Par: jedno slovo levo, drugo desno od sredine.
            length += 2;
        } else {
            waiting.insert(letter);
        }
    }
    // Sredina prima jedno slovo bez para, ma koliko ih čekalo.
    length + i32::from(!waiting.is_empty())
}
