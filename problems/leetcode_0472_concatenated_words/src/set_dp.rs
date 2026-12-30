//! Skup svih reči, pa DP po mestima za svaku reč posebno.
//! Vreme O(D · L²), memorija O(D); D je broj slova u svim rečima.

use std::collections::HashSet;

pub fn find_all_concatenated_words_in_a_dict(words: Vec<String>) -> Vec<String> {
    /// Da li je reč sastavljena od bar dve reči iz skupa?
    fn joined(word: &str, set: &HashSet<&str>) -> bool {
        let n = word.len();
        // ok[k]: prvih k slova se rastavlja na reči.
        let mut ok = vec![false; n + 1];
        ok[0] = true;
        for end in 1..=n {
            ok[end] = (0..end).any(|from| {
                // Cela reč je i sama u skupu, ali ona se ne računa.
                let whole = end - from == n;
                ok[from] && !whole && set.contains(&word[from..end])
            });
        }
        // Prazna reč bi inače prošla, jer je ok[0] istina.
        n > 0 && ok[n]
    }

    let set: HashSet<&str> = words.iter().map(String::as_str).collect();
    let found = words.iter().filter(|word| joined(word, &set));
    found.cloned().collect()
}
