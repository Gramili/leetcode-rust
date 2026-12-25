//! Reč kao skup od 26 bitova: par se proverava jednom operacijom.

/// Dva skupa slova nemaju ništa zajedničko kad im je presek nula.
pub fn max_product(words: Vec<String>) -> i32 {
    // bit 0 je a, bit 25 je z; ponovljeno slovo ne menja ništa
    let bit = |b: u8| 1_u32 << (b - b'a');
    let letters = |w: &String| w.bytes().fold(0, |set, b| set | bit(b));
    let sized = words.iter().map(|w| (w.len(), letters(w)));
    let sets: Vec<(usize, u32)> = sized.collect();

    let mut best = 0;
    for (i, &(len, set)) in sets.iter().enumerate() {
        for &(other_len, other) in &sets[i + 1..] {
            if set & other == 0 {
                best = best.max(len * other_len);
            }
        }
    }
    best as i32
}
