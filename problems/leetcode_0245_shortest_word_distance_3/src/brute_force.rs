//! Gruba sila: svaki par različitih mesta.

/// Mesta `i` i `j` moraju da budu različita i kad su reči iste.
pub fn shortest_word_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    let mut best = usize::MAX;
    for (i, first) in words_dict.iter().enumerate() {
        if *first != word1 {
            continue;
        }
        for (j, second) in words_dict.iter().enumerate() {
            // bez i != j bi svaka reč bila na rastojanju 0 od sebe
            if i != j && *second == word2 {
                best = best.min(i.abs_diff(j));
            }
        }
    }
    best as i32
}
