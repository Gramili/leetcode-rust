use std::sync::atomic::{AtomicU32, Ordering::Relaxed};

/// Uzme `n` slobodnih mesta, ako ih ima toliko.
pub fn take(free: &AtomicU32, n: u32) -> bool {
    // Od viđenog broja pravi nov. None znači da mesta nema dovoljno.
    let next = |left: u32| left.checked_sub(n);
    // Upisuje samo ako broj i dalje važi, a inače računa ponovo.
    free.fetch_update(Relaxed, Relaxed, next).is_ok()
}
