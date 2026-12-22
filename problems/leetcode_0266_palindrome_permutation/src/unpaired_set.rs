//! Skup slova koja čekaju par: drugo pojavljivanje izbaci prvo.

use std::collections::HashSet;

/// Na kraju su u skupu tačno slova koja se javljaju neparan broj puta.
pub fn can_permute_palindrome(s: String) -> bool {
    let mut unpaired = HashSet::new();
    for letter in s.chars() {
        // insert vraća false kad je slovo već unutra: ovo mu je par
        if !unpaired.insert(letter) {
            unpaired.remove(&letter);
        }
    }
    // jedno slovo bez para može da stane u sredinu, dva ne mogu
    unpaired.len() <= 1
}
