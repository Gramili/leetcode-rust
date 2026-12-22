//! Zbirovi u grupama: parovi, četvorke, bajtovi, pa sva četiri bajta.

/// Broj se gleda kao red malih brojača, i svi se sabiraju odjednom.
pub fn hamming_weight(n: i32) -> i32 {
    let mut x = n as u32;
    // par bitova (a, b) vredi 2a + b; kad se oduzme a, ostane a + b
    x -= (x >> 1) & 0x5555_5555;
    // susedni parovi se saberu u brojač od četiri bita (najviše 4)
    x = (x & 0x3333_3333) + ((x >> 2) & 0x3333_3333);
    // susedne četvorke u brojač od osam bita (najviše 8)
    x = (x + (x >> 4)) & 0x0F0F_0F0F;
    // proizvod je x + x<<8 + x<<16 + x<<24, pa se u najvišem bajtu
    // sastanu sva četiri brojača; ono iznad 32 bita namerno otpada
    (x.wrapping_mul(0x0101_0101) >> 24) as i32
}
