//! Slučajne operacije bez merila: test pada samo ako program padne.

/// Ono što se proverava.
pub trait Ids: Default {
    fn add(&mut self, id: u32) -> bool;
    fn remove(&mut self, id: u32) -> bool;
}

/// Mali generator: isto seme uvek daje isti niz brojeva.
struct Random(u32);

impl Random {
    fn next(&mut self) -> u32 {
        self.0 = self.0.wrapping_add(0x9E37_79B9);
        let z = (self.0 ^ (self.0 >> 16)).wrapping_mul(0x21F0_AAAD);
        let z = (z ^ (z >> 15)).wrapping_mul(0x735A_2D97);
        z ^ (z >> 15)
    }
}

/// Pusti `steps` operacija nad brojevima 1, 2 i 3.
pub fn run<S: Ids>(seed: u32, steps: usize) {
    let mut random = Random(seed);
    let mut set = S::default();
    for _ in 0..steps {
        let add = random.next() & 1 == 0;
        let id = 1 + random.next() % 3;
        // Odgovor nema sa čim da se uporedi, pa se odbacuje.
        if add {
            set.add(id);
        } else {
            set.remove(id);
        }
    }
}
