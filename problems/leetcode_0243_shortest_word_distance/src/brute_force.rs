//! Gruba sila: svako mesto prve reči sa svakim mestom druge.

/// Za svako mesto prve reči ceo spisak se pretraži ispočetka.
pub fn shortest_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    let mut best = usize::MAX;
    for (i, first) in words_dict.iter().enumerate() {
        if *first != word1 {
            continue;
        }
        for (j, second) in words_dict.iter().enumerate() {
            if *second == word2 {
                // druga reč sme da stoji i levo i desno od prve
                best = best.min(i.abs_diff(j));
            }
        }
    }
    best as i32
}
