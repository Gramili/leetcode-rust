use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

/// Poravnat je svaki brojač posebno, pa ima celu liniju za sebe:
/// 8 bajtova broja i 56 praznih.
#[repr(align(64))]
#[derive(Default)]
pub struct Own(pub AtomicU64);

#[derive(Default)]
pub struct Counters {
    pub first: Own,
    pub second: Own,
}

pub fn count(mine: &AtomicU64, rounds: u64) {
    for _ in 0..rounds {
        mine.fetch_add(1, Ordering::Relaxed);
    }
}

pub fn run(rounds: u64) -> u64 {
    let c = Box::new(Counters::default());
    thread::scope(|scope| {
        scope.spawn(|| count(&c.second.0, rounds));
        count(&c.first.0, rounds);
    });
    c.first.0.load(Ordering::Relaxed) + c.second.0.load(Ordering::Relaxed)
}
