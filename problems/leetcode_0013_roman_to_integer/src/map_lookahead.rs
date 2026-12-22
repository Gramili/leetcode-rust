//! Heš mapa i pogled na sledeće slovo: manje ispred većeg se oduzima.
//! Vreme O(n) u proseku, dodatna memorija O(1), jer slova ima sedam.

use std::collections::HashMap;

pub fn roman_to_int(s: String) -> i32 {
    let value_of = HashMap::from([
        (b'I', 1),
        (b'V', 5),
        (b'X', 10),
        (b'L', 50),
        (b'C', 100),
        (b'D', 500),
        (b'M', 1000),
    ]);

    let bytes = s.as_bytes();
    let mut total = 0;

    for (i, byte) in bytes.iter().enumerate() {
        let value = value_of[byte];

        // Iza poslednjeg slova nema ničega, i to se računa kao nula.
        let next = bytes.get(i + 1).map_or(0, |b| value_of[b]);

        // IV: slovo I stoji ispred većeg V, pa smanjuje zbir.
        if value < next {
            total -= value;
        } else {
            total += value;
        }
    }

    total
}
