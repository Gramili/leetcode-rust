//! Pretraga u širinu; susedi se traže poređenjem sa svim neposećenim rečima.
use std::collections::VecDeque;

pub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {
    // Da li se dve reči iste dužine razlikuju u tačno jednom slovu.
    // Staje čim nađe drugu razliku.
    fn one_apart(a: &[u8], b: &[u8]) -> bool {
        let mut diff = 0;
        for (x, y) in a.iter().zip(b) {
            if x != y {
                diff += 1;
                if diff > 1 {
                    return false;
                }
            }
        }
        diff == 1
    }

    let (begin, end) = (begin_word.as_bytes(), end_word.as_bytes());
    // Reči do kojih se još nije stiglo. Posećena reč se iz spiska
    // izbacuje, pa se svaka obradi najviše jednom. Početna je već
    // posećena, i ne sme da se vrati u red kao nečiji sused.
    let mut left: Vec<&[u8]> = word_list
        .iter()
        .map(|w| w.as_bytes())
        .filter(|&w| w != begin)
        .collect();
    if !left.contains(&end) {
        return 0; // cilj nije u rečniku, pa do njega nema koraka
    }
    // U redu su parovi (reč, broj reči u nizu do nje).
    let mut queue = VecDeque::from([(begin, 1)]);
    while let Some((word, steps)) = queue.pop_front() {
        let mut i = 0;
        // Svaka neposećena reč se poredi sa tekućom.
        while i < left.len() {
            if !one_apart(word, left[i]) {
                i += 1;
                continue;
            }
            // Sused: izlazi iz spiska; na mesto i dolazi poslednja reč,
            // pa se i ne povećava.
            let next = left.swap_remove(i);
            if next == end {
                return steps + 1;
            }
            queue.push_back((next, steps + 1));
        }
    }
    0 // red je prazan, a cilj nije dostignut
}
