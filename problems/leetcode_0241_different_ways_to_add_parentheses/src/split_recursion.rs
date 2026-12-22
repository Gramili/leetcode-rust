//! Rekurzija: svaki znak redom bude onaj koji se računa poslednji.

/// Sve što levi deo može da bude, sa svim što može desni.
pub fn diff_ways_to_compute(expression: String) -> Vec<i32> {
    fn values(text: &str) -> Vec<i32> {
        let mut all = Vec::new();
        for (i, sign) in text.bytes().enumerate() {
            if sign.is_ascii_digit() {
                continue;
            }
            // ovaj znak je poslednji, pa se delovi računaju pre njega
            let lefts = values(&text[..i]);
            let rights = values(&text[i + 1..]);
            for &a in &lefts {
                for &b in &rights {
                    // međurezultat sme da se prelije: ostatak je tačan
                    all.push(match sign {
                        b'+' => a.wrapping_add(b),
                        b'-' => a.wrapping_sub(b),
                        _ => a.wrapping_mul(b),
                    });
                }
            }
        }
        // nijedan znak: ceo tekst je jedan broj
        if all.is_empty() {
            all.push(text.parse().unwrap());
        }
        all
    }
    values(&expression)
}
