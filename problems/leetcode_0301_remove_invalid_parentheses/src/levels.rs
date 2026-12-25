//! Nivo po nivo: svi tekstovi bez jedne zagrade, pa bez dve, i tako redom.
//! Vreme O(n² · 2ⁿ), dodatna memorija O(n · 2ⁿ).

use std::collections::HashSet;

pub fn remove_invalid_parentheses(s: String) -> Vec<String> {
    /// Brojač otvorenih: nikad ispod nule, a na kraju tačno nula.
    fn valid(text: &str) -> bool {
        let mut open = 0;
        for c in text.bytes() {
            match c {
                b'(' => open += 1,
                b')' if open == 0 => return false,
                b')' => open -= 1,
                _ => {} // slova ne utiču na zagrade
            }
        }
        open == 0
    }

    // Svi različiti tekstovi iz kojih je obrisan isti broj zagrada.
    let mut level = HashSet::from([s]);
    loop {
        let good = level.iter().filter(|text| valid(text)).cloned();
        let good: Vec<String> = good.collect();
        // Prvi nivo koji ima ispravan tekst je i najmanji broj brisanja.
        // Bez zagrada je svaki tekst ispravan, pa se petlja završava.
        if !good.is_empty() {
            return good;
        }
        let mut next = HashSet::new();
        for text in &level {
            for (i, c) in text.char_indices() {
                if c == '(' || c == ')' {
                    // Skup sam odbaci tekst do kog se stiglo i drugim
                    // redosledom brisanja.
                    next.insert([&text[..i], &text[i + 1..]].concat());
                }
            }
        }
        level = next;
    }
}
