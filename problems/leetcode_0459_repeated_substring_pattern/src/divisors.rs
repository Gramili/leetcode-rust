//! Svaka dužina: ako len deli n, pomeri tekst za len i uporedi ga sa sobom.
//! Vreme O(n · d(n)), d(n) je broj delilaca; dodatna memorija O(1).

pub fn repeated_substring_pattern(s: String) -> bool {
    let text = s.as_bytes();
    let n = text.len();

    // Deo mora da stane bar dvaput, pa je najduži dug n / 2.
    (1..=n / 2)
        // Ako len ne deli n, na kraju ostane nepotpun deo.
        .filter(|len| n.is_multiple_of(*len))
        // Svako slovo je jednako onom koje je len mesta dalje. To su dva
        // isečka istog teksta: bez prvih len slova, i bez poslednjih len.
        .any(|len| text[len..] == text[..n - len])
}
