//! Klizni prozor koji se pomera za celu reč, posebno za svaki ostatak.
//! Vreme O(k · n), dodatna memorija O(m).

use std::collections::HashMap;

pub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {
    let (text, size) = (s.as_bytes(), words[0].len());
    let total = size * words.len();

    let mut need: HashMap<&[u8], usize> = HashMap::new();
    for word in &words {
        *need.entry(word.as_bytes()).or_insert(0) += 1;
    }

    let mut found = Vec::new();
    // Počeci sa istim ostatkom dele iste reči, pa čine jedan prolaz.
    for offset in 0..size {
        let mut seen: HashMap<&[u8], usize> = HashMap::new();
        let mut left = offset;
        for right in (offset + size..=text.len()).step_by(size) {
            let word = &text[right - size..right];
            let Some(&limit) = need.get(word) else {
                // Nijedan prozor ne sme da sadrži ovu reč: kreni iza nje.
                seen = HashMap::new();
                left = right;
                continue;
            };
            *seen.entry(word).or_insert(0) += 1;
            // Suvišna je samo reč koja je upravo ušla. Izbacuj sleva dok
            // ne izađe jedan njen primerak.
            while seen[word] > limit {
                let first = &text[left..left + size];
                seen.entry(first).and_modify(|count| *count -= 1);
                left += size;
            }
            if right - left == total {
                found.push(left as i32);
            }
        }
    }
    found
}
