//! Šablon u kome je `*` bilo koji tekst, a `?` jedno slovo.

/// Ceo tekst mora da odgovara. Bez dodatne memorije. O(m · n) u najgorem
/// slučaju, a za uobičajene šablone jedan prolaz.
pub fn glob_match(text: &str, pattern: &str) -> bool {
    let (mut t, mut p) = (text.chars(), pattern.chars());
    // Ostatak šablona iza poslednje zvezdice, i tekst koji ona još nije uzela.
    let mut star: Option<(std::str::Chars, std::str::Chars)> = None;
    loop {
        // `Chars` je mali i kopira se bez zauzimanja, pa je povratak jeftin.
        let mut rest = p.clone();
        let wanted = rest.next();
        if wanted == Some('*') {
            p = rest;
            star = Some((p.clone(), t.clone()));
            continue;
        }
        let mut ahead = t.clone();
        match (ahead.next(), wanted) {
            (None, None) => return true,
            (Some(c), Some(w)) if w == '?' || w == c => (t, p) = (ahead, rest),
            _ => {
                // Zapelo je: zvezdica uzima još jedno slovo. Dovoljno je
                // pomerati samo poslednju, ranije su već uzele najmanje.
                let Some((after, taken)) = &mut star else {
                    return false;
                };
                if taken.next().is_none() {
                    return false;
                }
                (t, p) = (taken.clone(), after.clone());
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn matches_like_a_shell() {
        for (text, pattern, expected) in [
            ("app-2026.log", "app-*.log", true),
            ("app-2026.log.gz", "app-*.log", false),
            ("šuma", "?uma", true),
            ("", "*", true),
            ("", "?", false),
            ("abcabd", "*ab?d", false),
            ("abcabxd", "*ab?d", true),
            ("a", "a*b", false),
        ] {
            assert_eq!(glob_match(text, pattern), expected, "{text} {pattern}");
        }
    }

    #[test]
    fn agrees_with_the_table() {
        let words = |letters: &[u8], longest: u32| -> Vec<String> {
            let k = letters.len() as u32;
            (0..=longest)
                .flat_map(|len| (0..k.pow(len)).map(move |n| (len, n)))
                .map(|(len, n)| {
                    (0..len)
                        .map(|i| letters[(n / k.pow(i) % k) as usize] as char)
                        .collect()
                })
                .collect()
        };
        for pattern in words(b"ab*?", 4) {
            for text in words(b"ab", 5) {
                let table = leetcode_0044_wildcard_matching::dp_row::is_match(
                    text.clone(),
                    pattern.clone(),
                );
                assert_eq!(glob_match(&text, &pattern), table, "{text} {pattern}");
            }
        }
    }
}
