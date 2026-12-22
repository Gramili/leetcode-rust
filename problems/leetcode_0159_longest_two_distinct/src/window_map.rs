//! Klizni prozor; HashMap broji koliko puta je koji znak u prozoru.

use std::collections::HashMap;

pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {
    let bytes = s.as_bytes();
    // Znak -> koliko ga ima u prozoru. Ključ postoji samo dok je
    // broj veći od nule, pa je len() broj različitih znakova.
    let mut counts: HashMap<u8, usize> = HashMap::new();
    let mut left = 0;
    let mut best = 0;
    for (right, &byte) in bytes.iter().enumerate() {
        *counts.entry(byte).or_insert(0) += 1;
        // Treći različit znak: skraćuj sleva dok jedan ne nestane.
        while counts.len() > 2 {
            let gone = bytes[left];
            let count = counts.get_mut(&gone).unwrap();
            *count -= 1;
            if *count == 0 {
                counts.remove(&gone);
            }
            left += 1;
        }
        best = best.max(right + 1 - left);
    }
    best as i32
}
