//! Reči kao brojevi: heš se računa jednom po mestu, a prozor broji u nizu.
//! Vreme O(k · n), dodatna memorija O(n).

use std::collections::HashMap;

pub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {
    let (text, size) = (s.as_bytes(), words[0].len());
    let total = size * words.len();
    if total > text.len() {
        return Vec::new();
    }

    // Različite reči dobijaju redne brojeve 0, 1, 2… Na mestu tog broja
    // stoji koliko još takvih reči može da uđe u prozor.
    let mut ids = HashMap::new();
    let mut spare = Vec::new();
    for word in &words {
        let id = *ids.entry(word.as_bytes()).or_insert(spare.len());
        if id == spare.len() {
            spare.push(0);
        }
        spare[id] += 1;
    }

    // Koja reč počinje na svakom mestu teksta, ili None. Posle ovoga
    // slova više nisu potrebna.
    let id_at: Vec<Option<usize>> = text
        .windows(size)
        // Posle copied u nizu stoji sam broj, a ne pogled na mapu.
        .map(|word| ids.get(word).copied())
        .collect();

    let mut found = Vec::new();
    for offset in 0..size {
        let mut left = offset;
        for at in (offset..id_at.len()).step_by(size) {
            // Izbacuj sleva dok za novu reč ne bude mesta. Za nepoznatu ga
            // nikad nema, pa se prozor isprazni do kraja.
            while left < at && id_at[at].is_none_or(|id| spare[id] == 0) {
                if let Some(first) = id_at[left] {
                    spare[first] += 1;
                }
                left += size;
            }
            match id_at[at] {
                Some(id) => spare[id] -= 1,
                None => left = at + size,
            }
            if at + size - left == total {
                found.push(left as i32);
            }
        }
        // Vrati i ono što je ostalo u prozoru, da sledeći prolaz krene od
        // punog broja.
        let rest = &id_at[left.min(id_at.len())..];
        for &id in rest.iter().step_by(size).flatten() {
            spare[id] += 1;
        }
    }
    found
}
