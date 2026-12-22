//! Pamćenje: za svako mesto spisak svih rečenica od njega do kraja.
//! Vreme i memorija O(n² · r), gde je r broj rečenica u odgovoru.

use std::collections::HashSet;

pub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {
    /// Sve rečenice za tekst od mesta `at` do kraja.
    fn tails<'m>(
        s: &str,
        at: usize,
        words: &HashSet<&str>,
        longest: usize,
        known: &'m mut Vec<Option<Vec<String>>>,
    ) -> &'m [String] {
        if known[at].is_none() {
            let mut found = Vec::new();
            for end in at + 1..=s.len().min(at + longest) {
                let word = &s[at..end];
                if !words.contains(word) {
                    continue;
                }
                if end == s.len() {
                    // Reč do samog kraja je rečenica sama za sebe.
                    found.push(word.to_string());
                } else {
                    // Ostatak se rešava jednom; ovde se samo produžava.
                    for tail in tails(s, end, words, longest, known) {
                        found.push(format!("{word} {tail}"));
                    }
                }
            }
            known[at] = Some(found);
        }
        known[at].as_deref().unwrap_or_default()
    }

    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);
    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();
    // None: za to mesto se još nije pitalo. Prazan spisak je odgovor.
    let mut known = vec![None; s.len()];
    tails(&s, 0, &words, longest, &mut known).to_vec()
}
