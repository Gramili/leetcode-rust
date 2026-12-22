//! Gruba sila: iz svakog početka idi desno dok se neki znak ne ponovi.
//! Vreme O(n²), dodatna memorija O(k), gde je k broj različitih znakova.

use std::collections::HashSet;

pub fn length_of_longest_substring(s: String) -> i32 {
    // Zadatak garantuje ASCII, pa je jedan bajt jedan znak.
    let bytes = s.as_bytes();
    let mut best = 0;

    // Svaki položaj isprobamo kao početak podniske.
    for start in 0..bytes.len() {
        // Skup je nov za svaki početak: ništa se ne pamti od ranije.
        let mut seen = HashSet::new();

        for &byte in &bytes[start..] {
            // insert vraća false ako je znak već u skupu. Svaka duža
            // podniska sa istim početkom bi sadržala isto ponavljanje.
            if !seen.insert(byte) {
                break;
            }
        }

        // U skupu su tačno znakovi podniske koja počinje na start.
        best = best.max(seen.len());
    }

    best as i32
}
