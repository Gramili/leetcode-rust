//! Podeli pa vladaj: slovo kojeg je premalo ne može ni u jedan dobar deo.

/// Vreme O(n · 26), dodatna memorija O(1): dubina je najviše 26.
pub fn longest_substring(s: String, k: i32) -> i32 {
    fn longest(part: &[u8], k: usize) -> usize {
        // Kraći od k nema mesta ni za jedno slovo. Ovde staje i prazan deo.
        if part.len() < k {
            return 0;
        }
        let mut counts = [0; 26];
        for &byte in part {
            counts[usize::from(byte - b'a')] += 1;
        }
        // Slovo iz ovog dela, a ima ga manje od k: tu se deo seče.
        let rare = |byte: &u8| counts[usize::from(byte - b'a')] < k;
        if !part.iter().any(rare) {
            return part.len();
        }
        // Svaki komad ima bar jednu vrstu slova manje od celog dela.
        let pieces = part.split(rare);
        pieces.map(|piece| longest(piece, k)).max().unwrap_or(0)
    }
    longest(s.as_bytes(), k as usize) as i32
}
