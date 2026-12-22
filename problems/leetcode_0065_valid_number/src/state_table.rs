//! Konačni automat zapisan kao tabela: red je stanje, kolona vrsta znaka.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_number(s: String) -> bool {
    // Oznaka da prelaza nema, dakle da je zapis pogrešan.
    const BAD: u8 = 8;

    // Kolone: cifra, znak, tačka, slovo e, sve ostalo.
    const NEXT: [[u8; 5]; 8] = [
        [2, 1, 3, BAD, BAD],     // 0: početak
        [2, BAD, 3, BAD, BAD],   // 1: pročitan znak
        [2, BAD, 4, 5, BAD],     // 2: cifre, bez tačke
        [4, BAD, BAD, BAD, BAD], // 3: tačka, a cifre još nema
        [4, BAD, BAD, 5, BAD],   // 4: ima i tačku i cifru
        [7, 6, BAD, BAD, BAD],   // 5: pročitano e
        [7, BAD, BAD, BAD, BAD], // 6: znak izložioca
        [7, BAD, BAD, BAD, BAD], // 7: cifre izložioca
    ];

    // Broj je ispravan samo ako se tekst završi u jednom od ovih stanja.
    const GOOD: [u8; 3] = [2, 4, 7];

    let mut state = 0;
    for byte in s.bytes() {
        // Koja je ovo kolona?
        let kind = match byte {
            b'0'..=b'9' => 0,
            b'+' | b'-' => 1,
            b'.' => 2,
            b'e' | b'E' => 3,
            _ => 4,
        };

        // Sve odluke su već u tabeli, pa je korak samo jedno čitanje.
        state = NEXT[usize::from(state)][kind];
        if state == BAD {
            // Nijedan nastavak ne može da popravi početak.
            return false;
        }
    }
    GOOD.contains(&state)
}
