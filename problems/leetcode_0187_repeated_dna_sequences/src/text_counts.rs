//! Heš tabela: ključ je sam tekst prozora, a vrednost broj pojavljivanja.

use std::collections::HashMap;

/// Svaki prozor se uveća u tabeli, a upiše u trenutku kad stigne do 2.
pub fn find_repeated_dna_sequences(s: String) -> Vec<String> {
    // ključevi su pogledi na `s`, pa se slova ne prepisuju
    let mut counts: HashMap<&str, u32> = HashMap::new();
    let mut repeated = Vec::new();
    // `end` je mesto iza prozora; za tekst kraći od 10 petlja je prazna
    for end in 10..=s.len() {
        let window = &s[end - 10..end];
        let count = counts.entry(window).or_default();
        *count += 1;
        // tačno 2, a ne „bar 2“: treće pojavljivanje ne sme opet u odgovor
        if *count == 2 {
            repeated.push(window.to_string());
        }
    }
    repeated
}
