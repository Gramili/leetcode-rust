//! XOR svih slova: svako koje ima para se poništi, a dodato ostane.

/// Čita oba teksta kao jedan niz bajtova.
pub fn find_the_difference(s: String, t: String) -> char {
    // x ^ x je 0 i x ^ 0 je x, a redosled nije bitan
    let extra = s
        .bytes()
        .chain(t.bytes())
        .fold(0, |acc, letter| acc ^ letter);
    char::from(extra)
}
