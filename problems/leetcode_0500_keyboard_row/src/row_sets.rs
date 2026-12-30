//! Tri skupa slova: reč je dobra ako cela staje u jedan od njih.

use std::collections::HashSet;

/// Vreme O(L), gde je L ukupan broj slova; do tri pokušaja po reči.
pub fn find_words(words: Vec<String>) -> Vec<String> {
    let rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
    let rows = rows.map(|row| HashSet::<char>::from_iter(row.chars()));

    let one_row = |word: &String| {
        // kopija samo za proveru; vraća se reč kakva je bila
        let low = word.to_ascii_lowercase();
        let fits = |row: &HashSet<_>| low.chars().all(|c| row.contains(&c));
        // red koji sadrži sva slova; dva takva ne postoje
        rows.iter().any(fits)
    };
    words.into_iter().filter(one_row).collect()
}
