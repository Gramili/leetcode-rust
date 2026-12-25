//! Klizni prozor: brojač za svaki znak, a levi kraj ide dok treba.

pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    // Koliko primeraka svakog znaka je u prozoru.
    let mut counts = [0u32; 256];
    // Koliko brojača nije nula.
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
        while distinct > k {
            let gone = &mut counts[usize::from(bytes[left])];
            *gone -= 1;
            if *gone == 0 {
                distinct -= 1;
            }
            left += 1;
        }
        // Prozor je opet ispravan, i to najduži sa ovim krajem.
        best = best.max(right + 1 - left);
    }
    best as i32
}
