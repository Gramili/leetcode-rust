//! Poslednji pogodak: jedno zapamćeno mesto, ma koja od dve reči bila tu.

/// Najbliži par su uvek dva susedna pogotka, pa raniji nisu potrebni.
pub fn shortest_word_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    let same = word1 == word2;
    let mut best = usize::MAX;
    // mesto poslednjeg pogotka i da li je to bila prva reč
    let mut last: Option<(usize, bool)> = None;
    for (i, word) in words_dict.iter().enumerate() {
        let is_first = *word == word1;
        // kad su reči iste, drugo poređenje ne bi reklo ništa novo
        if !is_first && (same || *word != word2) {
            continue;
        }
        if let Some((place, was_first)) = last {
            // par čine različite reči, ili dve pojave iste kad se to traži
            if same || is_first != was_first {
                best = best.min(i - place);
            }
        }
        last = Some((i, is_first));
    }
    best as i32
}
