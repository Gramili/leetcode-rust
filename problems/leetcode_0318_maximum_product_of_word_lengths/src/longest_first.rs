//! Skupovi od najduže reči: čim proizvod ne može da poraste, stop.

use std::cmp::Reverse;

/// Od najdužih ka najkraćim, pa se većina parova i ne pogleda.
pub fn max_product(mut words: Vec<String>) -> i32 {
    const BLOCK: usize = 16;
    words.sort_unstable_by_key(|w| Reverse(w.len()));
    // bit 0 je a, bit 25 je z; ponovljeno slovo ne menja ništa
    let bit = |b: u8| 1_u32 << (b - b'a');
    let letters = |w: &String| w.bytes().fold(0, |set, b| set | bit(b));
    let sets: Vec<u32> = words.iter().map(letters).collect();

    let mut best = 0;
    for (i, &set) in sets.iter().enumerate() {
        let len = words[i].len();
        // sve odavde nadalje je najviše ovoliko dugačko
        if len * len <= best {
            break;
        }
        // od mesta end nadalje su prekratke da bi proizvod porastao
        let end = words.partition_point(|w| len * w.len() > best);
        let apart = |other: &u32| set & other == 0;
        // blok se pregleda ceo, bez grananja: procesor to radi uporedo
        let any = |b: &[u32]| b.iter().fold(false, |hit, o| hit | apart(o));
        let mut blocks = sets[i..end].chunks(BLOCK);
        if let Some(k) = blocks.position(any) {
            // prva takva reč je i najduža, pa dalje ne treba tražiti
            let from = i + k * BLOCK;
            let skip = sets[from..end].iter().position(apart).unwrap_or(0);
            best = len * words[from + skip].len();
        }
    }
    best as i32
}
