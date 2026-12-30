//! Tabela po bajtovima: četiri čitanja daju svih osam cifara.

pub fn to_hex(num: i32) -> String {
    /// Za svaki bajt njegove dve cifre, izračunate pri prevođenju.
    const PAIRS: [[u8; 2]; 256] = {
        let digits = b"0123456789abcdef";
        let mut pairs = [[0; 2]; 256];
        let mut byte = 0;
        while byte < 256 {
            pairs[byte] = [digits[byte / 16], digits[byte % 16]];
            byte += 1;
        }
        pairs
    };

    // Bajtovi od najvišeg; negativan broj je već u komplementu dvojke.
    let mut text = [0; 8];
    for (pair, byte) in text.chunks_exact_mut(2).zip(num.to_be_bytes()) {
        pair.copy_from_slice(&PAIRS[usize::from(byte)]);
    }
    // Vodeće nule se preskaču, ali poslednja cifra uvek ostaje.
    let zeros = (num as u32 | 1).leading_zeros() as usize / 4;
    String::from_utf8(text[zeros..].to_vec()).expect("samo cifre i slova")
}
