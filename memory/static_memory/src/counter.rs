use std::sync::atomic::{AtomicUsize, Ordering};

// Jedno mesto za ceo program, od početka do kraja.
static CALLS: AtomicUsize = AtomicUsize::new(0);

fn call() {
    CALLS.fetch_add(1, Ordering::Relaxed);
}

pub fn run(n: usize) -> usize {
    let before = CALLS.load(Ordering::Relaxed);
    for _ in 0..n {
        call();
    }
    CALLS.load(Ordering::Relaxed) - before
}
