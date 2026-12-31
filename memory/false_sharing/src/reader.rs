use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

/// `limit` se posle pravljenja nikad ne menja, ali stoji
/// odmah pored brojača koji se menja stalno.
#[repr(align(64))]
pub struct Shared {
    pub hits: AtomicU64,
    pub limit: AtomicU64,
}

pub fn count(hits: &AtomicU64, rounds: u64) {
    for _ in 0..rounds {
        hits.fetch_add(1, Ordering::Relaxed);
    }
}

/// Zbir granica; ova nit u zajedničku liniju ništa ne upisuje.
pub fn read(limit: &AtomicU64, rounds: u64) -> u64 {
    let mut seen = 0;
    for _ in 0..rounds {
        seen += limit.load(Ordering::Relaxed);
    }
    seen
}

pub fn run(rounds: u64) -> u64 {
    let (hits, limit) = (AtomicU64::new(0), AtomicU64::new(5));
    let c = Box::new(Shared { hits, limit });
    let seen = thread::scope(|scope| {
        let other = scope.spawn(|| read(&c.limit, rounds));
        count(&c.hits, rounds);
        other.join().unwrap()
    });
    c.hits.load(Ordering::Relaxed) + seen
}
