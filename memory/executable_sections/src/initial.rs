use std::sync::atomic::{AtomicU32, Ordering::Relaxed};

static START: AtomicU32 = AtomicU32::new(7);
static COUNT: AtomicU32 = AtomicU32::new(0);

pub fn run(n: u32) -> u32 {
    // Menja se memorija. Fajl na disku ostaje kakav jeste.
    START.fetch_add(n, Relaxed);
    COUNT.fetch_add(n, Relaxed);
    START.load(Relaxed) - COUNT.load(Relaxed)
}
