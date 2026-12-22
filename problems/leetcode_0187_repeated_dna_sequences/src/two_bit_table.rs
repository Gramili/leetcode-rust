//! Broj prozora je mesto u tabeli koja za svaki od 4^10 prozora pamti
//! dva bita: nije viđen, viđen jednom, već upisan.

/// Isti klizni broj kao kod sortiranja, ali se ne čuva: odmah se pogleda
/// njegovo mesto u tabeli i odluči da li prozor ide u odgovor.
pub fn find_repeated_dna_sequences(s: String) -> Vec<String> {
    const MASK: usize = (1 << 20) - 1;

    // 2^20 prozora po dva bita, po 32 u svakom u64: 2^15 brojeva, 256 KB
    let mut table = vec![0_u64; 1 << 15];
    let mut repeated = Vec::new();
    let mut code = 0;
    for (at, letter) in s.bytes().enumerate() {
        // A 0, C 1, T 2, G 3: toliko vrede bitovi 1 i 2 u ASCII kodu
        let pair = usize::from(letter >> 1) & 3;
        code = ((code << 2) | pair) & MASK;
        // prvih devet slova još ne čine ceo prozor
        if at < 9 {
            continue;
        }
        // gornjih 15 bitova bira u64, a donjih 5 mesto u njemu
        let word = &mut table[code >> 5];
        let shift = 2 * (code & 31);
        match *word >> shift & 3 {
            0b00 => *word |= 0b01 << shift, // prvi put
            0b01 => {
                // drugi put: upiši, i zapamti da je upisan
                *word |= 0b10 << shift;
                repeated.push(s[at - 9..=at].to_string());
            }
            _ => {} // treći put i dalje: već je u odgovoru
        }
    }
    repeated
}
