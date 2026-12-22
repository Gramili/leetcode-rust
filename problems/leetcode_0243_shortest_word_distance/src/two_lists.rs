//! Dva spiska mesta: izdvoji gde je koja reč, pa hodaj kroz oba uporedo.

/// Mesta su uređena sama od sebe, jer se spisak čita redom.
pub fn shortest_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    let places = |wanted: &str| -> Vec<usize> {
        let all = words_dict.iter().enumerate();
        all.filter(|(_, word)| *word == wanted)
            .map(|(place, _)| place)
            .collect()
    };
    let (a, b) = (places(&word1), places(&word2));

    let (mut i, mut j) = (0, 0);
    let mut best = usize::MAX;
    while i < a.len() && j < b.len() {
        best = best.min(a[i].abs_diff(b[j]));
        // manje mesto je sa ovim već dalo svoje najbolje rastojanje
        if a[i] < b[j] {
            i += 1;
        } else {
            j += 1;
        }
    }
    best as i32
}
