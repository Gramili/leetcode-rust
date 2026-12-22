//! Gruba sila: od svakog mesta čitaj dok tekst može da bude ispravan.
//! Vreme O(n²), dodatna memorija O(1).

pub fn longest_valid_parentheses(s: String) -> i32 {
    let text = s.as_bytes();
    let mut best = 0;

    for start in 0..text.len() {
        // Koliko je otvorenih zagrada od mesta start još bez para.
        let mut depth = 0;
        for (read, &c) in text[start..].iter().enumerate() {
            depth += if c == b'(' { 1 } else { -1 };

            // Zatvorena bez para: nijedan duži deo odavde nije ispravan.
            if depth < 0 {
                break;
            }
            // Sve otvorene su dobile par, pa je deo do ovog mesta ispravan.
            if depth == 0 {
                best = best.max(read + 1);
            }
        }
    }

    best as i32
}
