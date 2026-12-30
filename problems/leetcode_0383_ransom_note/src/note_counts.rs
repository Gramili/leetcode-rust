//! Brojači poruke: prebroj šta treba, pa čitaj izvor dok se sve ne nađe.

/// `need[k]` je koliko još k-tog slova azbuke treba naći u izvoru.
pub fn can_construct(ransom_note: String, magazine: String) -> bool {
    // duža poruka ne može da se sastavi, ma koja slova bila
    if ransom_note.len() > magazine.len() {
        return false;
    }
    let mut need = [0_u32; 26];
    for letter in ransom_note.bytes() {
        need[usize::from(letter - b'a')] += 1;
    }
    // zbir svih brojača, da se tabela ne pregleda posle svakog slova
    let mut missing = ransom_note.len();
    for letter in magazine.bytes() {
        let count = &mut need[usize::from(letter - b'a')];
        if *count > 0 {
            *count -= 1;
            missing -= 1;
            if missing == 0 {
                // sve je nađeno, ostatak izvora se ne čita
                return true;
            }
        }
    }
    // izvor je pročitan do kraja, a nešto još fali
    missing == 0
}
