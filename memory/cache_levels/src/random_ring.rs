/// Cela keš linija: veza, i naziv koji obilazak ne čita.
#[repr(align(64))]
pub struct Slot {
    pub next: usize,
    pub name: [u8; 56],
}

/// Jedan krug kroz sve članove, izmešanim redom.
pub fn build(n: usize) -> Vec<Slot> {
    let new = |next| Slot {
        next,
        name: [b'-'; 56],
    };
    let mut ring: Vec<Slot> = (0..n).map(new).collect();
    let mut seed = 3u32;
    for i in (1..n).rev() {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        // Uvek je j < i, pa zamene daju tačno jedan krug.
        let j = (u64::from(seed) * i as u64) >> 32;
        ring.swap(i, j as usize);
    }
    ring
}

/// Zbir mesta na koja se stiglo, posle zadatog broja skokova.
pub fn walk(ring: &[Slot], steps: usize) -> usize {
    let (mut at, mut total) = (0, 0);
    for _ in 0..steps {
        total += at;
        // Kuda dalje, zna se tek kad ovaj član stigne.
        at = ring[at].next;
    }
    total
}

pub fn run(n: usize) -> usize {
    let ring = build(n);
    walk(&ring, 2 * n)
}
