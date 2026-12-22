//! Gde se jedan tekst pojavljuje u drugom.

/// Sva mesta (u bajtovima), bez preklapanja. Posao radi biblioteka: O(n + m)
/// i u najgorem slučaju, bez dodatne memorije.
pub fn positions<'a>(text: &'a str, wanted: &'a str) -> impl Iterator<Item = usize> + 'a {
    text.match_indices(wanted).map(|(at, _)| at)
}

/// Sva mesta, i kad se pojavljivanja preklapaju. Za `n` pojavljivanja je to
/// `n` nastavaka pretrage, pa je na tekstu kao „aaaa“ sporije: O(n · m).
pub fn overlapping_positions<'a>(
    text: &'a str,
    wanted: &'a str,
) -> impl Iterator<Item = usize> + 'a {
    // Sledeća pretraga kreće jedno slovo iza prethodnog mesta, a ne iza
    // celog nađenog teksta. Prazan traženi tekst ne daje ništa.
    let step = wanted.chars().next().map_or(0, char::len_utf8);
    let mut from = 0;
    std::iter::from_fn(move || {
        let at = from + text[from..].find(wanted).filter(|_| step > 0)?;
        from = at + step;
        Some(at)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_all() {
        assert_eq!(positions("ababab", "ab").collect::<Vec<_>>(), [0, 2, 4]);
        // Bez preklapanja: „aa“ je u „aaa“ nađeno jednom.
        assert_eq!(positions("aaa", "aa").collect::<Vec<_>>(), [0]);
        assert_eq!(
            overlapping_positions("aaa", "aa").collect::<Vec<_>>(),
            [0, 1]
        );
        assert_eq!(
            overlapping_positions("šašaša", "šaša").collect::<Vec<_>>(),
            [0, 3]
        );
        assert_eq!(overlapping_positions("a", "").count(), 0);
        assert_eq!(positions("čaša", "ša").collect::<Vec<_>>(), [3]);
        assert_eq!(positions("abc", "x").count(), 0);
    }
}
