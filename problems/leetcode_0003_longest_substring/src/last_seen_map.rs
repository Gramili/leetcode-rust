//! Klizni prozor sa heš mapom poslednjih položaja: radi za sve znakove.
//! Vreme O(n) u proseku, dodatna memorija O(k).

use std::collections::HashMap;

pub fn length_of_longest_substring(s: String) -> i32 {
    // Za svaki viđen znak: mesto iza njegovog poslednjeg pojavljivanja.
    let mut next_start = HashMap::new();
    let mut left = 0;
    let mut best = 0;

    // chars, a ne bytes: slovo kao što je č zauzima dva bajta, a treba
    // da se broji kao jedan znak. Zato i indeks broji znakove.
    for (right, c) in s.chars().enumerate() {
        // Jedan poziv upisuje novi položaj i vraća stari, ako postoji.
        if let Some(old) = next_start.insert(c, right + 1) {
            // Stari položaj može da bude i levo od prozora, pa treba max.
            left = left.max(old);
        }

        // Prozor od left do right nema ponavljanja.
        best = best.max(right + 1 - left);
    }

    best as i32
}
