//! Pretraga u širinu; susedi nastaju zamenom svakog slova sa a–z.
use std::collections::{HashSet, VecDeque};

pub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {
    let end = end_word.as_bytes();
    // Skup reči do kojih se još nije stiglo. Reči se ne kopiraju:
    // skup drži samo poglede na bajtove iz word_list.
    let mut unseen: HashSet<&[u8]> = word_list.iter().map(|w| w.as_bytes()).collect();
    if !unseen.contains(end) {
        return 0; // cilj nije u rečniku
    }
    // Početna reč može da bude i u rečniku; ne sme da se vrati u red.
    unseen.remove(begin_word.as_bytes());
    let mut queue = VecDeque::from([(begin_word.as_bytes(), 1)]);
    // Jedan radni niz za sve kandidate, da se ne zauzima memorija.
    let mut buf = Vec::new();
    while let Some((word, steps)) = queue.pop_front() {
        buf.clear();
        buf.extend_from_slice(word);
        for i in 0..buf.len() {
            let old = buf[i];
            for c in b'a'..=b'z' {
                buf[i] = c;
                // take vraća reč iz skupa i izbacuje je: to je i
                // provera i oznaka „posećeno“ u jednom koraku.
                let Some(next) = unseen.take(&buf[..]) else {
                    continue;
                };
                if next == end {
                    return steps + 1;
                }
                queue.push_back((next, steps + 1));
            }
            buf[i] = old; // vrati slovo pre prelaska na sledeće mesto
        }
    }
    0
}
