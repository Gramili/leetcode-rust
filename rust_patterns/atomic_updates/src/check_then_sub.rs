use std::sync::atomic::{AtomicU32, Ordering::Relaxed};

/// Uzme `n` slobodnih mesta, ako ih ima toliko.
pub fn take(free: &AtomicU32, n: u32) -> bool {
    if free.load(Relaxed) < n {
        return false;
    }
    // Oduzimanje je jedan potez, ali uslov je proveren pre njega.
    free.fetch_sub(n, Relaxed);
    true
}
