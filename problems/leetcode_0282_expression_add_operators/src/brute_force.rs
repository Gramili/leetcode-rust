//! Gruba sila: napiši svaki izraz, pa ga izračunaj od početka.
//! Vreme O(n · 4ⁿ), dodatna memorija O(n).

pub fn add_operators(num: String, target: i32) -> Vec<String> {
    /// Vrednost izraza, ili `None` kad neki broj počinje suvišnom nulom.
    fn value(text: &str) -> Option<i64> {
        // `last` je sabirak koji još može da se množi (zadatak 227).
        let (mut sum, mut last, mut before) = (0, 0, '+');
        let mut rest = text;
        loop {
            let end = rest.find(['+', '-', '*']).unwrap_or(rest.len());
            let number = &rest[..end];
            if number.len() > 1 && number.starts_with('0') {
                return None;
            }
            // Deset cifara ne staje u i32, pa se računa u i64.
            let number: i64 = number.parse().ok()?;
            match before {
                '+' => (sum, last) = (sum + last, number),
                '-' => (sum, last) = (sum + last, -number),
                _ => last *= number,
            }
            let Some(sign) = rest[end..].chars().next() else {
                return Some(sum + last);
            };
            (before, rest) = (sign, &rest[end + 1..]);
        }
    }

    let mut found = Vec::new();
    // Po dva bita za svaki razmak između cifara: četiri mogućnosti.
    for code in 0..1_u32 << (2 * (num.len() - 1)) {
        let mut text = String::with_capacity(2 * num.len());
        for (i, digit) in num.chars().enumerate() {
            if i > 0 {
                match (code >> (2 * (i - 1))) & 3 {
                    0 => {} // bez znaka: cifre se spajaju u broj
                    1 => text.push('+'),
                    2 => text.push('-'),
                    _ => text.push('*'),
                }
            }
            text.push(digit);
        }
        if value(&text) == Some(i64::from(target)) {
            found.push(text);
        }
    }
    found
}
