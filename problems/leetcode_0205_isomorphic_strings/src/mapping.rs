//! Jedna tabela zamena i spisak zauzetih slova.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn is_isomorphic(s: String, t: String) -> bool {
    // Oznaka praznog mesta. Bajt 0xFF ne postoji ni u jednom String-u.
    const FREE: u8 = 0xFF;

    // Za svaki bajt iz s: čime se zamenjuje.
    let mut swap = [FREE; 256];
    // Za svaki bajt iz t: da li je već nečija zamena.
    let mut taken = [false; 256];

    for (a, b) in s.bytes().zip(t.bytes()) {
        let to = &mut swap[usize::from(a)];

        // Već poznat par. Ovde se završi skoro svaki krug.
        if *to == b {
            continue;
        }

        // Slovo a ima drugu zamenu, ili je b već dato nekom drugom.
        if *to != FREE || taken[usize::from(b)] {
            return false;
        }

        // Novo slovo dobija slobodnu zamenu.
        *to = b;
        taken[usize::from(b)] = true;
    }
    true
}
