use std::sync::atomic::{AtomicU64, Ordering};

pub fn run(n: u64) -> u64 {
    // Samo broj, bez stanja sa strane.
    let total = AtomicU64::new(0);
    for _ in 0..n {
        // Čitanje, sabiranje i upis u jednom koraku.
        total.fetch_add(1, Ordering::Relaxed);
    }
    total.into_inner()
}
