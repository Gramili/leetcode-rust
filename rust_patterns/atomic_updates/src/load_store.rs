use std::sync::atomic::{AtomicU32, Ordering::Relaxed};

/// Uzme `n` slobodnih mesta, ako ih ima toliko.
pub fn take(free: &AtomicU32, n: u32) -> bool {
    let left = free.load(Relaxed);
    if left < n {
        return false;
    }
    // Između ova dva reda bilo koja nit može da promeni broj.
    free.store(left - n, Relaxed);
    true
}
