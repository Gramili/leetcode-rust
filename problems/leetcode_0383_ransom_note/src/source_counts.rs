//! Brojači izvora: prebroj šta izvor ima, pa neka poruka troši.

/// `left[k]` je koliko je k-tog slova azbuke ostalo na raspolaganju.
pub fn can_construct(ransom_note: String, magazine: String) -> bool {
    // duža poruka ne može da se sastavi, ma koja slova bila
    if ransom_note.len() > magazine.len() {
        return false;
    }
    let mut left = [0_u32; 26];
    for letter in magazine.bytes() {
        // slovo je indeks: a je 0, b je 1, sve do z, koje je 25
        left[usize::from(letter - b'a')] += 1;
    }
    for letter in ransom_note.bytes() {
        let count = &mut left[usize::from(letter - b'a')];
        if *count == 0 {
            // ovog slova je ponestalo, ostatak poruke nije važan
            return false;
        }
        *count -= 1;
    }
    true
}
