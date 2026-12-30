//! Dva pokazivača: kroz oba teksta se ide samo napred, i to jednom.

/// Za svako slovo iz s uzima se prvo takvo u ostatku teksta t.
pub fn is_subsequence(s: String, t: String) -> bool {
    // deo t koji još nije potrošen; njegov početak je drugi pokazivač
    let mut rest = t.as_bytes();
    for letter in s.bytes() {
        // preskočena slova ne trebaju ni sledećima, pa se ne vraća po njih
        let Some(skipped) = rest.iter().position(|&x| x == letter) else {
            return false;
        };
        // najranije mesto je uvek dobro: iza njega ostaje najviše teksta
        rest = &rest[skipped + 1..];
    }
    // svako slovo je našlo mesto; za prazno s petlja nije ni počela
    true
}
