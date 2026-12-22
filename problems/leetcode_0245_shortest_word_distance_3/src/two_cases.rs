//! Dva slučaja: za iste reči jedan postupak, za različite drugi.

/// Različite reči idu kao u zadatku 243, a iste gledaju prethodnu pojavu.
pub fn shortest_word_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    let mut best = usize::MAX;
    if word1 == word2 {
        // jedna reč: rastojanje do njene prethodne pojave
        let mut previous = None;
        for (i, word) in words_dict.iter().enumerate() {
            if *word == word1 {
                if let Some(p) = previous {
                    best = best.min(i - p);
                }
                previous = Some(i);
            }
        }
        return best as i32;
    }
    // dve reči: poslednje mesto svake
    let (mut last1, mut last2) = (None, None);
    for (i, word) in words_dict.iter().enumerate() {
        if *word == word1 {
            last1 = Some(i);
        } else if *word == word2 {
            last2 = Some(i);
        } else {
            continue;
        }
        if let (Some(a), Some(b)) = (last1, last2) {
            best = best.min(a.abs_diff(b));
        }
    }
    best as i32
}
