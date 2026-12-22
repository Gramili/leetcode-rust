//! Klizni prozor sa tabelom poslednjih položaja: levi kraj skače.
//! Vreme O(n), dodatna memorija O(k). Ovo je izabrano rešenje.

pub fn length_of_longest_substring(s: String) -> i32 {
    // Za svaki ASCII znak: indeks iza njegovog poslednjeg pojavljivanja.
    // Nula znači da znak još nije viđen, pa Option nije potreban.
    let mut next_start = [0; 128];

    let mut left = 0;
    let mut best = 0;

    for (right, byte) in s.bytes().enumerate() {
        // Kod znaka je ujedno indeks u tabeli.
        let slot = &mut next_start[usize::from(byte)];

        // Ako je znak već u prozoru, prozor mora da počne iza njega.
        // Bez max bi zastareo položaj vratio levi kraj unazad.
        left = left.max(*slot);

        // Od sada je ovo poslednje pojavljivanje tog znaka.
        *slot = right + 1;

        // Prozor od left do right nema ponavljanja.
        best = best.max(right + 1 - left);
    }

    best as i32
}
