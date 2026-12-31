use std::sync::atomic::{AtomicU32, Ordering};
use std::thread;

pub fn run(price: u32) -> u32 {
    let total = AtomicU32::new(0);
    thread::scope(|scope| {
        let other = scope.spawn(|| {
            total.fetch_add(price, Ordering::Relaxed);
        });
        total.fetch_add(price, Ordering::Relaxed); // glavna nit
        // Posle join-a se vidi sve što je druga nit uradila.
        other.join().unwrap();
    });
    total.load(Ordering::Relaxed)
}
