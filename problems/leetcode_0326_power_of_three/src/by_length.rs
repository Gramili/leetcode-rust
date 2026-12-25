//! Jedini kandidat: za svaku dužinu binarnog zapisa postoji najviše jedan
//! stepen trojke, pa je dovoljno jedno čitanje i jedno poređenje.

/// Dužina zapisa kaže koji stepen bi to morao da bude.
pub fn is_power_of_three(n: i32) -> bool {
    // POWERS[k] je stepen trojke od 2^k do 2^(k + 1) - 1, ili 0 kad ga nema
    const POWERS: [i32; 31] = {
        let mut table = [0; 31];
        let mut power = 1_i32;
        loop {
            table[power.ilog2() as usize] = power;
            // puni se pri prevođenju; staje kad sledeći izađe iz i32
            match power.checked_mul(3) {
                Some(next) => power = next,
                None => break table,
            }
        }
    };
    // pozitivan broj nikad nije 0, pa prazno mesto ne može da prođe
    n > 0 && POWERS[n.ilog2() as usize] == n
}
