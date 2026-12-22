//! Klizni prozor sa skupom: kad se znak ponovi, skraćuj prozor sleva.
//! Vreme O(n) u proseku, dodatna memorija O(k).

use std::collections::HashSet;

pub fn length_of_longest_substring(s: String) -> i32 {
    let bytes = s.as_bytes();

    // U skupu su uvek tačno znakovi iz prozora bytes[left..=right].
    let mut window = HashSet::new();
    let mut left = 0;
    let mut best = 0;

    // Desni kraj ide kroz ceo tekst, po jedan znak u svakom krugu.
    for (right, &byte) in bytes.iter().enumerate() {
        // Dok je isti znak još u prozoru, izbacuj znakove sleva.
        // Poslednji izbačen je baš taj raniji primerak.
        while window.contains(&byte) {
            window.remove(&bytes[left]);
            left += 1;
        }

        // Sada znak sigurno nije u prozoru, pa sme da uđe.
        window.insert(byte);

        // Prozor je ispravan; uporedi ga sa najdužim do sada.
        best = best.max(right + 1 - left);
    }

    best as i32
}
