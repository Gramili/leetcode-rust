//! Precrtavanje: svako slovo poruke izbaci jedno isto iz izvora.

/// `rest` su slova izvora koja još nisu potrošena.
pub fn can_construct(ransom_note: String, magazine: String) -> bool {
    if ransom_note.len() > magazine.len() {
        return false;
    }
    let mut rest = magazine.into_bytes();
    for letter in ransom_note.bytes() {
        match rest.iter().position(|&other| other == letter) {
            // red ostatka nije bitan, pa rupu popuni poslednje slovo
            Some(i) => rest.swap_remove(i),
            None => return false,
        };
    }
    true
}
