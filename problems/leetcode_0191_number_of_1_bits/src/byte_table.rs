//! Tabela za bajt: broj jedinica svakog od 256 bajtova je unapred poznat.

/// Broj se podeli na četiri bajta, i četiri pročitana broja se saberu.
pub fn hamming_weight(n: i32) -> i32 {
    // računa se pri prevođenju, pa poziv zatiče gotovu tabelu
    const ONES: [u8; 256] = {
        let mut table = [0_u8; 256];
        let mut b = 1;
        while b < 256 {
            // bez poslednjeg bita to je b / 2, a on je već izračunat
            table[b] = table[b / 2] + (b as u8 & 1);
            b += 1;
        }
        table
    };

    // redosled bajtova nije važan, jer se rezultati samo sabiraju
    let bytes = n.to_be_bytes();
    bytes.iter().map(|&b| i32::from(ONES[usize::from(b)])).sum()
}
