//! DP nad prefiksima: ok[i] kaže da li se prvih i znakova rastavlja.
//! Vreme O(n · L²) zbog heširanja, memorija O(n + m · L).

use std::collections::HashSet;

pub fn word_break(s: String, word_dict: Vec<String>) -> bool {
    let s = s.as_bytes();
    // Duže reči od najduže u rečniku nema smisla ni tražiti.
    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);
    let mut words = HashSet::new();
    words.extend(word_dict.iter().map(String::as_bytes));
    // ok[0]: prazan početak je rastavljen bez ijedne reči.
    let mut ok = vec![false; s.len() + 1];
    ok[0] = true;
    for end in 1..=s.len() {
        let first = end.saturating_sub(longest);
        // Poslednja reč prefiksa počinje na mestu from. Pre nje mora da
        // stoji prefiks za koji se već zna da se rastavlja.
        let fits = |from: usize| ok[from] && words.contains(&s[from..end]);
        ok[end] = (first..end).any(fits);
    }
    ok[s.len()]
}
