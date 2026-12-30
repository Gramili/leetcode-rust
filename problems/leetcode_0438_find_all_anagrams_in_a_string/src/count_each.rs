//! Svaki deo iznova: iz svakog početka prebroj slova i uporedi brojeve.

/// Delovi su anagrami tačno kad imaju isti broj svakog od 26 slova.
pub fn find_anagrams(s: String, p: String) -> Vec<i32> {
    fn counts(part: &[u8]) -> [u32; 26] {
        let mut table = [0; 26];
        for &byte in part {
            // slovo je indeks: a je 0, b je 1, sve do z
            table[usize::from(byte - b'a')] += 1;
        }
        table
    }

    let need = counts(p.as_bytes());
    let mut found = Vec::new();
    // kad je p duže od s, nema nijednog dela i petlja se preskače
    for (start, part) in s.as_bytes().windows(p.len()).enumerate() {
        // brojevi iz prethodnog dela su bačeni, sve ide od nule
        if counts(part) == need {
            found.push(start as i32);
        }
    }
    found
}
