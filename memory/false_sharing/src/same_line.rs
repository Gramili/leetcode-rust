use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

/// Svakoj niti njen brojač. Cela struktura počinje na adresi
/// deljivoj sa 64, pa oba sigurno staju u istu liniju.
#[repr(align(64))]
#[derive(Default)]
pub struct Counters {
    pub first: AtomicU64,
    pub second: AtomicU64,
}

pub fn count(mine: &AtomicU64, rounds: u64) {
    for _ in 0..rounds {
        mine.fetch_add(1, Ordering::Relaxed);
    }
}

pub fn run(rounds: u64) -> u64 {
    let c = Box::new(Counters::default());
    thread::scope(|scope| {
        scope.spawn(|| count(&c.second, rounds));
        count(&c.first, rounds);
    });
    c.first.load(Ordering::Relaxed) + c.second.load(Ordering::Relaxed)
}
