//! Red po red: svaku dosadašnju reč produži svakim slovom sledeće cifre.
//! Vreme O(n · 4ⁿ), dodatna memorija O(n · 4ⁿ) za prethodni red.

pub fn letter_combinations(digits: String) -> Vec<String> {
    // Slova na tasterima telefona; cifra je indeks, a 0 i 1 nemaju slova.
    const KEYS: [&str; 10] = [
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz",
    ];

    // Bez cifara nema nijedne reči, pa ni prazne.
    if digits.is_empty() {
        return Vec::new();
    }

    // Pre prve cifre postoji jedan početak: prazan.
    let mut words = vec![String::new()];

    for digit in digits.bytes() {
        let letters = KEYS[usize::from(digit - b'0')];

        words = words
            .iter()
            .flat_map(|word| {
                // Svaka reč daje onoliko novih koliko taster ima slova, a
                // sve te male grupe se spajaju u jedan red.
                letters.chars().map(move |c| format!("{word}{c}"))
            })
            .collect();
    }

    words
}
