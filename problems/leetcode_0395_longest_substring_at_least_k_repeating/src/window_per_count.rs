//! Klizni prozor za svaki broj različitih slova, od 1 naviše.

/// Vreme O(n · 26), dodatna memorija O(1).
pub fn longest_substring(s: String, k: i32) -> i32 {
    let (bytes, k) = (s.as_bytes(), k as usize);
    let mut present = [false; 26];
    for &byte in bytes {
        present[usize::from(byte - b'a')] = true;
    }
    let kinds = present.iter().filter(|x| **x).count();
    let mut best = 0;
    // Za `target` vrsta po k komada treba bar target * k mesta.
    for target in 1..=kinds.min(bytes.len() / k) {
        let mut counts = [0; 26];
        // Vrsta u prozoru, i koliko ih ima bar k komada.
        let (mut distinct, mut enough) = (0, 0);
        let mut left = 0;
        for (right, &byte) in bytes.iter().enumerate() {
            let count = &mut counts[usize::from(byte - b'a')];
            *count += 1;
            distinct += usize::from(*count == 1);
            enough += usize::from(*count == k);
            // Uz stalan `target` je ovo običan prozor: vrsta je previše.
            while distinct > target {
                let count = &mut counts[usize::from(bytes[left] - b'a')];
                enough -= usize::from(*count == k);
                distinct -= usize::from(*count == 1);
                *count -= 1;
                left += 1;
            }
            // Sve vrste iz prozora imaju bar k komada.
            if enough == distinct {
                best = best.max(right + 1 - left);
            }
        }
    }
    best as i32
}
