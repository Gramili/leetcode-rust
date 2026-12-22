//! Klizni prozor sa tabelom brojača po kodu znaka, bez heširanja.

pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {
    let bytes = s.as_bytes();
    // Za svaki ASCII znak: koliko ga ima u prozoru.
    let mut counts = [0u32; 128];
    // Koliko polja u tabeli nije nula.
    let mut distinct = 0;
    let mut left = 0;
    let mut best = 0;
    for (right, &byte) in bytes.iter().enumerate() {
        let slot = &mut counts[usize::from(byte)];
        if *slot == 0 {
            distinct += 1;
        }
        *slot += 1;
        // Previše različitih: levi kraj ide napred, znak po znak.
        while distinct > 2 {
            let gone = &mut counts[usize::from(bytes[left])];
            *gone -= 1;
            if *gone == 0 {
                distinct -= 1;
            }
            left += 1;
        }
        best = best.max(right + 1 - left);
    }
    best as i32
}
