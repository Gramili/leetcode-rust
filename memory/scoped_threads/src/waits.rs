use std::sync::atomic::{AtomicU32, Ordering};
use std::thread;

pub fn run(price: u32) -> u32 {
    let prices = [price, 2 * price, 3 * price];
    let total = AtomicU32::new(0);
    thread::scope(|scope| {
        scope.spawn(|| total.fetch_add(prices[0], Ordering::Relaxed));
        scope.spawn(|| total.fetch_add(prices[2], Ordering::Relaxed));
        // Nijedna ručka nije sačuvana, i nigde ne piše join.
    }); // ovde se čeka
    total.into_inner()
}
