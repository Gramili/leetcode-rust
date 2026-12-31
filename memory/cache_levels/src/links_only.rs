/// Samo veze, po 4 bajta. Nazivi bi bili u drugom nizu.
pub fn build(n: usize) -> Vec<u32> {
    let mut ring: Vec<u32> = (0..n as u32).collect();
    let mut seed = 3u32;
    for i in (1..n).rev() {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        // Isti brojevi, pa i isti krug kao u prvom programu.
        let j = (u64::from(seed) * i as u64) >> 32;
        ring.swap(i, j as usize);
    }
    ring
}

/// Zbir mesta na koja se stiglo, posle zadatog broja skokova.
pub fn walk(ring: &[u32], steps: usize) -> usize {
    let (mut at, mut total) = (0, 0);
    for _ in 0..steps {
        total += at;
        // Šesnaest veza u liniji, umesto jedne.
        at = ring[at] as usize;
    }
    total
}

pub fn run(n: usize) -> usize {
    let ring = build(n);
    walk(&ring, 2 * n)
}
