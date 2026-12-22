//! Dva obrtanja: obrni ceo niz, pa svaku reč vrati u čitljiv oblik.

/// Vreme O(n), dodatna memorija O(1).
pub fn reverse_words(s: &mut Vec<char>) {
    // svaka reč dođe tačno na svoja mesta, ali je napisana naopako
    s.reverse();
    // delovi između razmaka su reči; i poslednja, iza koje razmaka nema
    for word in s.split_mut(|&c| c == ' ') {
        word.reverse();
    }
}
