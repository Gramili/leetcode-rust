//! Gruba sila: svako slovo prve reči precrta jedno isto u drugoj.

/// `rest` su slova druge reči koja još nisu precrtana.
pub fn is_anagram(s: String, t: String) -> bool {
    if s.len() != t.len() {
        return false;
    }
    let mut rest = t.into_bytes();
    for letter in s.bytes() {
        match rest.iter().position(|&other| other == letter) {
            // redosled ostatka nije bitan, pa rupu popuni poslednje slovo
            Some(i) => rest.swap_remove(i),
            None => return false,
        };
    }
    // dužine su iste, pa je sve precrtano
    true
}
