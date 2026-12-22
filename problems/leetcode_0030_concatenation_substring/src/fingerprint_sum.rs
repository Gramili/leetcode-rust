//! Zbir otisaka: svaka reč je jedan broj, a redosled ne menja zbir.
//! Vreme u proseku O(k · n) bez potvrda, najgore O(m · n); memorija O(n).

pub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {
    /// Otisak reči. Mešanje posle svakog slova je neophodno: bez njega bi
    /// "ab" + "cd" i "ad" + "cb" imali isti zbir.
    fn print_of(word: &[u8]) -> u64 {
        const MIX: u64 = 0x9E37_79B9_7F4A_7C15;
        word.iter().fold(0, |hash: u64, &byte| {
            let next = (hash ^ u64::from(byte)).wrapping_mul(MIX);
            next ^ (next >> 32)
        })
    }

    let (text, size) = (s.as_bytes(), words[0].len());
    let total = size * words.len();

    let mut sorted: Vec<&[u8]> = Vec::new();
    // Zbir sme da se prelije preko 64 bita, jer se preliva svuda isto.
    let mut target = 0_u64;
    for word in &words {
        sorted.push(word.as_bytes());
        target = target.wrapping_add(print_of(word.as_bytes()));
    }
    sorted.sort_unstable();
    let prints: Vec<u64> = text.windows(size).map(print_of).collect();

    let mut found = Vec::new();
    for offset in 0..size {
        let mut sum = 0_u64;
        for at in (offset..prints.len()).step_by(size) {
            sum = sum.wrapping_add(prints[at]);
            // Dok nije ušlo dovoljno reči, prozor još nema početak.
            let Some(start) = (at + size).checked_sub(total) else {
                continue;
            };
            if sum == target {
                // Isti zbir je samo nagoveštaj. Potvrda su sortirane reči.
                let part = &text[start..at + size];
                let mut window: Vec<_> = part.chunks_exact(size).collect();
                window.sort_unstable();
                if window == sorted {
                    found.push(start as i32);
                }
            }
            sum = sum.wrapping_sub(prints[start]);
        }
    }
    found
}
