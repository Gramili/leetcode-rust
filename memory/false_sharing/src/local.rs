use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

/// Brojači su opet u istoj liniji, kao u prvom programu.
#[repr(align(64))]
#[derive(Default)]
pub struct Counters {
    pub first: AtomicU64,
    pub second: AtomicU64,
}

pub fn count(mine: &AtomicU64, rounds: u64) {
    // Broji se na sopstvenom stack-u, koji druga nit ne dira.
    let mut own = 0;
    for _ in 0..rounds {
        own += 1;
    }
    // Zajednička linija se dira jednom, na kraju.
    mine.fetch_add(own, Ordering::Relaxed);
}

pub fn run(rounds: u64) -> u64 {
    let c = Box::new(Counters::default());
    thread::scope(|scope| {
        scope.spawn(|| count(&c.second, rounds));
        count(&c.first, rounds);
    });
    c.first.load(Ordering::Relaxed) + c.second.load(Ordering::Relaxed)
}
