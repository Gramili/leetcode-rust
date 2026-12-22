//! Gruba sila: svaki od n - 1 razmaka između slova je ili rez ili nije, pa
//! je svaka podela jedna maska od n - 1 bitova. Proveri sve maske.
//! Vreme O(n · 2ⁿ), dodatna memorija O(n) pored rezultata.

pub fn partition(s: String) -> Vec<Vec<String>> {
    let bytes = s.as_bytes();
    let n = bytes.len();
    // Deo [i, j) je palindrom ako se slova poklapaju spolja ka sredini.
    let is_palindrome = |i: usize, j: usize| {
        let part = &bytes[i..j];
        part.iter().eq(part.iter().rev())
    };

    let mut result = Vec::new();
    let mut ends = Vec::with_capacity(n);
    for mask in 0..1_u32 << (n - 1) {
        // Bit k znači rez posle slova k; kraj teksta je uvek rez.
        ends.clear();
        let cuts = (0..n - 1).filter(|k| mask >> k & 1 == 1);
        ends.extend(cuts.map(|k| k + 1));
        ends.push(n);
        // Svaki deo mora da bude palindrom; prvi koji nije odbacuje masku.
        let mut start = 0;
        let ok = ends.iter().all(|&end| {
            let good = is_palindrome(start, end);
            start = end;
            good
        });
        if ok {
            let mut start = 0;
            let parts = ends
                .iter()
                .map(|&end| {
                    let part = s[start..end].to_string();
                    start = end;
                    part
                })
                .collect();
            result.push(parts);
        }
    }
    result
}
