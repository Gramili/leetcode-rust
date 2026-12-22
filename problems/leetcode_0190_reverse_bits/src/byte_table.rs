//! Tabela od 256 obrnutih bajtova: četiri čitanja umesto 32 koraka.

/// Broj se podeli na četiri bajta. Svaki se obrne čitanjem iz tabele, a
/// redosled bajtova se okrene pri sastavljanju.
pub fn reverse_bits(n: i32) -> i32 {
    // računa se pri prevođenju, pa poziv zatiče gotovu tabelu
    const REVERSED: [u8; 256] = {
        let mut table = [0_u8; 256];
        let mut b = 1;
        while b < 256 {
            // b bez poslednjeg bita je već obrnut: pomeri ga za jedno
            // mesto, a poslednji bit dođe na prazno mesto na vrhu
            table[b] = (table[b / 2] >> 1) | ((b as u8 & 1) << 7);
            b += 1;
        }
        table
    };

    // od najvišeg bajta ka najnižem
    let [a, b, c, d] = n.to_be_bytes();
    // poslednji bajt dolazi na prvo mesto
    i32::from_be_bytes([d, c, b, a].map(|byte| REVERSED[usize::from(byte)]))
}
