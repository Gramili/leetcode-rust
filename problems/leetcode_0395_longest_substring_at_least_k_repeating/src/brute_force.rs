//! Gruba sila: iz svakog početka idi udesno i broji slova kojih je malo.

/// Vreme O(n²), dodatna memorija O(1).
pub fn longest_substring(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    let mut best = 0;
    for start in 0..bytes.len() {
        // Ni ceo ostatak teksta nije duži od nađenog.
        if bytes.len() - start <= best {
            break;
        }
        let mut counts = [0; 26];
        // Koliko slova je u delu, a javlja se manje od k puta.
        let mut short = 0;
        for (i, &byte) in bytes[start..].iter().enumerate() {
            let count = &mut counts[usize::from(byte - b'a')];
            *count += 1;
            if *count == 1 {
                short += 1;
            }
            if *count == k {
                short -= 1;
            }
            if short == 0 {
                best = best.max(i + 1);
            }
            // Bez prekida: i neispravan deo može kasnije da se popravi.
        }
    }
    best as i32
}
