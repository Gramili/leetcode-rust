//! Sito po segmentima: isti bitovi, ali uvek u istih 32 KB memorije.
//! Memorija O(√n), a radni deo ne izlazi iz najbrže memorije procesora.

/// Koliko ima prostih brojeva do n, zajedno sa n.
pub fn count(n: usize) -> usize {
    count_in_blocks(n, 32 * 1024)
}

/// Isto, sa zadatom dužinom segmenta u bajtovima.
pub fn count_in_blocks(n: usize, bytes: usize) -> usize {
    if n < 2 {
        return 0;
    }
    // Bit i predstavlja broj 2i + 1.
    let slots = n.div_ceil(2);
    // Uz svaki prost do korena pamti se njegov sledeći umnožak.
    let mut marks: Vec<(usize, usize)> = odd_primes(n.isqrt())
        .into_iter()
        .map(|p| (p, p * p / 2))
        .collect();

    let mut block = vec![0u8; bytes.min(slots.div_ceil(8))];
    let bits = block.len() * 8;
    let mut count = slots;
    for start in (0..slots).step_by(bits) {
        // Ista memorija za svaki deo; poslednji ume da bude kraći.
        block.fill(0);
        let len = bits.min(slots - start);
        for (p, next) in &mut marks {
            let mut at = *next - start;
            while at < len {
                block[at / 8] |= 1 << (at % 8);
                at += *p;
            }
            // Prvi umnožak iza ovog dela čeka naredni.
            *next = start + at;
        }
        let gone: u32 = block.iter().map(|b| b.count_ones()).sum();
        count -= gone as usize;
    }
    count
}

/// Neparni prosti brojevi do `limit`, običnim sitom.
fn odd_primes(limit: usize) -> Vec<usize> {
    let mut crossed = vec![false; limit + 1];
    let mut primes = Vec::new();
    for p in (3..=limit).step_by(2) {
        if !crossed[p] {
            primes.push(p);
            for multiple in (p * p..=limit).step_by(2 * p) {
                crossed[multiple] = true;
            }
        }
    }
    primes
}
