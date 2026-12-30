//! Mašina stanja: tabela kaže u koje stanje se prelazi posle kog bajta.

/// Stanje je broj nastavaka koji nedostaju, a peto stanje znači grešku.
pub fn valid_utf8(data: Vec<i32>) -> bool {
    const BAD: u8 = 4;
    // kolona je stanje: 0, 1, 2 ili 3 nastavka nedostaju, pa greška
    const NEXT: [[u8; 5]; 9] = [
        [0, BAD, BAD, BAD, BAD], // 0xxxxxxx: ceo znak
        [BAD, 0, 1, 2, BAD],     // 10xxxxxx: nastavak
        [1, BAD, BAD, BAD, BAD], // 110xxxxx: početak, još jedan
        [2, BAD, BAD, BAD, BAD], // 1110xxxx: početak, još dva
        [3, BAD, BAD, BAD, BAD], // 11110xxx: početak, još tri
        [BAD; 5],                // pet i više jedinica ne postoji
        [BAD; 5],
        [BAD; 5],
        [BAD; 5],
    ];
    let mut state = 0;
    for x in data {
        // vrsta bajta je broj vodećih jedinica, od 0 do 8
        let kind = (x as u8).leading_ones() as usize;
        state = NEXT[kind][usize::from(state)];
    }
    // iz greške nema izlaza, a 1, 2 i 3 znače prekinut znak
    state == 0
}
