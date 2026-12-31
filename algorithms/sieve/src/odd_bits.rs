//! Isto sito, ali samo neparni brojevi, i po jedan bit za svaki.
//! Šesnaest puta manje memorije; svaki upis je malo skuplji.

/// Koliko ima prostih brojeva do n, zajedno sa n.
pub fn count(n: usize) -> usize {
    if n < 2 {
        return 0;
    }
    // Bit i predstavlja broj 2i + 1, a osam bitova staje u bajt.
    let slots = n.div_ceil(2);
    let mut crossed = vec![0u8; slots.div_ceil(8)];
    let mut p = 3;
    while p * p <= n {
        let own = p / 2;
        if crossed[own / 8] & (1 << (own % 8)) == 0 {
            // Skok za p bitova je skok za 2p brojeva: parne preskače.
            let mut slot = p * p / 2;
            while slot < slots {
                crossed[slot / 8] |= 1 << (slot % 8);
                slot += p;
            }
        }
        p += 2;
    }
    // Bit 0 je broj 1. Nije prost, ali se broji umesto broja 2.
    let gone: usize = crossed.iter().map(|b| b.count_ones() as usize).sum();
    slots - gone
}
