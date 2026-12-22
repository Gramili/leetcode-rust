//! Zbijanje u mestu: očišćeni znakovi se prepišu na početak istog niza,
//! bez ijednog grananja, pa se porede dve polovine.
//! Vreme O(n), dodatna memorija O(1): koristi se bafer dobijenog teksta.

pub fn is_palindrome(s: String) -> bool {
    /// Za svaki bajt: malo slovo ili cifra ako se računa, a inače nula.
    /// Pravi se pri prevođenju, pa u programu košta samo čitanje.
    const CLEAN: [u8; 256] = {
        let mut table = [0; 256];
        let mut byte = 0;
        // U const bloku nema for petlje, pa ide while.
        while byte < 256 {
            let b = byte as u8;
            if b.is_ascii_alphanumeric() {
                table[byte] = b.to_ascii_lowercase();
            }
            byte += 1;
        }
        table
    };

    // Tekst je naš, pa njegovi bajtovi smeju da se menjaju.
    let mut bytes = s.into_bytes();
    // Prvih kept mesta su već očišćeni znakovi.
    let mut kept = 0;
    for read in 0..bytes.len() {
        let clean = CLEAN[usize::from(bytes[read])];
        // Upis ide uvek, a kept raste samo za slovo ili cifru. Znak koji
        // se ne računa biće prepisan sledećim, pa nema ni if-a ni skoka.
        bytes[kept] = clean;
        kept += usize::from(clean != 0);
    }
    // Prva polovina mora da bude obrnuta druga; srednji znak nema par.
    let (front, back) = bytes[..kept].split_at(kept / 2);
    front.iter().eq(back.iter().rev().take(kept / 2))
}
