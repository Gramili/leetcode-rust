//! Bit po bit: najniži bit ulaza odlazi u rezultat, 32 puta.

/// Bitovi izlaze iz ulaza zdesna i ulaze u rezultat zdesna, pa onaj koji
/// je izašao prvi na kraju stoji najviše levo.
pub fn reverse_bits(n: i32) -> i32 {
    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak
    let mut rest = n as u32;
    let mut out = 0_u32;
    // uvek 32 kruga: i nule ispred broja moraju da pređu na drugi kraj
    for _ in 0..32 {
        // mesto za novi bit, pa najniži bit ostatka na to mesto
        out = (out << 1) | (rest & 1);
        rest >>= 1;
    }
    out as i32
}
