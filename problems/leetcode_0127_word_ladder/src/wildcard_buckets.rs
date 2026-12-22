//! Pretraga u širinu; reči su unapred razvrstane po obrascima „h*t“.
use std::collections::{HashMap, HashSet, VecDeque};

pub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {
    // Obrazac reči sa zvezdicom na mestu i: „hot“, i = 1 daje „h*t“.
    fn pattern(word: &[u8], i: usize) -> Vec<u8> {
        let mut key = word.to_vec();
        key[i] = b'*';
        key
    }

    let end = end_word.as_bytes();
    let words: Vec<&[u8]> = word_list.iter().map(|w| w.as_bytes()).collect();
    if !words.contains(&end) {
        return 0;
    }
    // Svaka reč ulazi u onoliko kanti koliko ima slova. Dve reči su
    // susedi tačno kad dele bar jednu kantu.
    let mut buckets: HashMap<Vec<u8>, Vec<&[u8]>> = HashMap::new();
    for &w in &words {
        for i in 0..w.len() {
            buckets.entry(pattern(w, i)).or_default().push(w);
        }
    }
    // Reči koje su već bile u redu, uključujući i početnu.
    let mut seen = HashSet::from([begin_word.as_bytes()]);
    let mut queue = VecDeque::from([(begin_word.as_bytes(), 1)]);
    while let Some((word, steps)) = queue.pop_front() {
        for i in 0..word.len() {
            // Kanta se isprazni pri prvom čitanju: svi njeni članovi
            // su sada u redu ili posećeni, pa drugi put ne bi dala ništa.
            let Some(group) = buckets.remove(&pattern(word, i)) else {
                continue;
            };
            for next in group {
                // insert vraća false ako je reč već bila tu.
                if !seen.insert(next) {
                    continue;
                }
                if next == end {
                    return steps + 1;
                }
                queue.push_back((next, steps + 1));
            }
        }
    }
    0
}
