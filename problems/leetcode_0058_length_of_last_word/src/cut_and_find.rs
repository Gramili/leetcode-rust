//! Odseci razmake sa kraja, pa nađi poslednji preostali razmak.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn length_of_last_word(s: String) -> i32 {
    // Pogled na isti tekst, bez razmaka na kraju. Ništa se ne kopira.
    let text = s.trim_ascii_end();

    // Reč počinje odmah iza razmaka. Ako ga nema, ceo tekst je reč.
    let start = text.rfind(' ').map_or(0, |space| space + 1);
    (text.len() - start) as i32
}
