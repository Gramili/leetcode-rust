/// Cela keš linija: veza, i naziv koji obilazak ne čita.
#[repr(align(64))]
pub struct Slot {
    pub next: usize,
    pub name: [u8; 56],
}

/// Isti oblik, samo svaki član vodi na susedni.
pub fn build(n: usize) -> Vec<Slot> {
    let new = |next| Slot {
        next,
        name: [b'-'; 56],
    };
    (0..n).map(|i| new((i + 1) % n)).collect()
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
