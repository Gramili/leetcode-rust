//! Bit po bit: najniži bit ide u zbir, a ostatak se pomera za mesto udesno.

/// Svaki bit se pogleda, i nule i jedinice, dok ne ostane ništa.
pub fn hamming_weight(n: i32) -> i32 {
    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak
    let mut rest = n as u32;
    let mut count = 0;
    while rest != 0 {
        // poslednji bit je 0 ili 1, pa može pravo u zbir
        count += rest & 1;
        rest >>= 1;
    }
    count as i32
}
