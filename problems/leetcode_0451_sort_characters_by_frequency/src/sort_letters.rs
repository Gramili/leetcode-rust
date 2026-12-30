//! Uređuju se samo različiti znakovi, a njih je najviše 62. Tekst se zatim
//! ispiše iznova, znak po znak, svaki onoliko puta koliko ga ima.
use std::cmp::Reverse;

pub fn frequency_sort(s: String) -> String {
    let mut text = s.into_bytes();
    // Znaci su slova i cifre, pa je svaki kod manji od 128.
    let mut count = [0_u32; 128];
    for &c in &text {
        count[c as usize] += 1;
    }
    // Od celog teksta ostaje spisak u kom je svaki znak jednom. Od '0'
    // do 'z' su sve cifre i slova, a mesta između njih imaju nulu.
    let mut letters: Vec<u8> = Vec::with_capacity(62);
    letters.extend((b'0'..=b'z').filter(|&c| count[c as usize] > 0));
    letters.sort_unstable_by_key(|&c| Reverse(count[c as usize]));
    // Ulaz više ne treba, pa odgovor ide u istu memoriju.
    text.clear();
    for c in letters {
        text.resize(text.len() + count[c as usize] as usize, c);
    }
    String::from_utf8(text).unwrap()
}
