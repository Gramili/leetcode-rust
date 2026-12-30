//! Ceo tekst se uredi, a ključ je broj pojavljivanja znaka, pa sam znak.
use std::cmp::Reverse;

pub fn frequency_sort(s: String) -> String {
    let mut text = s.into_bytes();
    // Znaci su slova i cifre, pa je svaki kod manji od 128.
    let mut count = [0_u32; 128];
    for &c in &text {
        count[c as usize] += 1;
    }
    // Drugi deo ključa drži iste znakove zajedno kad dva različita
    // imaju jednak broj. Bez njega bi smeli da se izmešaju.
    text.sort_unstable_by_key(|&c| (Reverse(count[c as usize]), c));
    String::from_utf8(text).unwrap()
}
