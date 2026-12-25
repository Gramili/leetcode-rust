//! Bitovi: ceo sloj iznosa se jednim pomeranjem poveća za vrednost kovanice.

/// U sloju `count` bit s znači: s se plaća sa tačno toliko, ne sa manje.
pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {
    if amount == 0 {
        return 0;
    }
    let amount = amount as usize;
    let words = amount / 64 + 1;
    let mut seen = vec![0_u64; words];
    let mut layer = vec![0_u64; words];
    // sa nula kovanica se plaća samo iznos nula
    seen[0] = 1;
    layer[0] = 1;
    let coins: Vec<usize> = coins.into_iter().map(|c| c as usize).collect();
    for count in 1.. {
        let mut next = vec![0_u64; words];
        for &coin in coins.iter().filter(|&&c| c <= amount) {
            // pomeranje za coin: cele reči, pa ostatak unutar reči
            let (jump, shift) = (coin / 64, coin % 64);
            for (to, &from) in next[jump..].iter_mut().zip(&layer) {
                *to |= from << shift;
            }
            if shift > 0 {
                // gornji bitovi prelaze u sledeću reč
                let above = next.iter_mut().skip(jump + 1);
                for (to, &from) in above.zip(&layer) {
                    *to |= from >> (64 - shift);
                }
            }
        }
        // ostaju samo iznosi koji se ranije nisu mogli platiti
        let mut any = 0;
        for (new, old) in next.iter_mut().zip(&mut seen) {
            *new &= !*old;
            *old |= *new;
            any |= *new;
        }
        if seen[amount / 64] >> (amount % 64) & 1 == 1 {
            return count;
        }
        if any == 0 {
            return -1;
        }
        layer = next;
    }
    unreachable!("svaki sloj doda bar jedan iznos, a iznosa je konačno")
}
