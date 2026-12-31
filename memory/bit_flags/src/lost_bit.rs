use std::sync::atomic::{AtomicU8, Ordering::Relaxed};

/// Koraci dve niti, ispisani redom kojim su se desili.
pub fn run(n: u32) -> String {
    let flags = AtomicU8::new(0);
    // Prva nit uključuje bit 0, a druga bit n.
    let (read, other) = (1_u8, 1_u8 << n);
    let first = flags.load(Relaxed);
    let second = flags.load(Relaxed);
    flags.store(first | read, Relaxed);
    flags.store(second | other, Relaxed);
    // Uzmi šta je ostalo i vrati na nulu.
    let lost = flags.swap(0, Relaxed);
    // Isti posao, a čitanje i upis su jedan korak.
    flags.fetch_or(read, Relaxed);
    flags.fetch_or(other, Relaxed);
    let kept = flags.into_inner();
    format!("{lost:08b} {kept:08b}")
}
