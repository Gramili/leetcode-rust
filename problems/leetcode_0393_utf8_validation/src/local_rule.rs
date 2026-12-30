//! Lokalno pravilo: da li bajt mora da bude nastavak kažu tri pre njega.

/// Bez brojača koji ide od bajta do bajta, pa se proverava više odjednom.
pub fn valid_utf8(data: Vec<i32>) -> bool {
    const BLOCK: usize = 64;
    // ispred bloka stoje tri bajta pre njega; na početku su to nule
    let mut bytes = [0_u8; 3 + BLOCK];
    for part in data.chunks(BLOCK) {
        let n = part.len();
        for (byte, x) in bytes[3..].iter_mut().zip(part) {
            *byte = *x as u8;
        }
        // ista mesta gledana četiri puta, svaki put pomereno za jedan
        let (third, second) = (&bytes[..n], &bytes[1..][..n]);
        let (first, now) = (&bytes[2..][..n], &bytes[3..][..n]);
        let mut wrong = false;
        for i in 0..n {
            // traži ga 110 ili više jedan pre, 1110 ili više dva pre,
            // ili 11110 tri pre
            let mut expected = first[i] >= 0xC0;
            expected |= second[i] >= 0xE0;
            expected |= third[i] >= 0xF0;
            let continuation = now[i] & 0xC0 == 0x80;
            // bez izlaska iz petlje, da bi poređenja mogla da idu uporedo
            wrong |= (expected != continuation) | (now[i] >= 0xF8);
        }
        if wrong {
            return false;
        }
        // poslednja tri bajta ovog bloka su prva tri za sledeći
        bytes.copy_within(n..n + 3, 0);
    }
    // posle kraja nema bajtova, pa ih niko ne sme ni očekivati
    bytes[2] < 0xC0 && bytes[1] < 0xE0 && bytes[0] < 0xF0
}
