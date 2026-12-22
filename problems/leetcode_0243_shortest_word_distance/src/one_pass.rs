//! Jedan prolaz: za svaku od dve reči pamti se samo poslednje mesto.

/// Kad naiđe jedna reč, najbliža druga sa leve strane je ona poslednja.
pub fn shortest_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    // None: ta reč još nije viđena, pa nema ni rastojanja
    let (mut last1, mut last2) = (None, None);
    let mut best = usize::MAX;
    for (i, word) in words_dict.iter().enumerate() {
        if *word == word1 {
            last1 = Some(i);
        } else if *word == word2 {
            last2 = Some(i);
        } else {
            // ostale reči ne menjaju ništa
            continue;
        }
        if let (Some(a), Some(b)) = (last1, last2) {
            // jedno od ta dva mesta je i, a drugo je levo od njega
            best = best.min(a.abs_diff(b));
        }
    }
    best as i32
}
