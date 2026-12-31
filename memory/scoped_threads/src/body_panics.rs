use std::panic;
use std::sync::atomic::{AtomicU32, Ordering};
use std::thread;
use std::time::Duration;

pub fn run(price: u32) -> u32 {
    let paid = AtomicU32::new(0);
    let result = panic::catch_unwind(|| {
        thread::scope(|scope| {
            scope.spawn(|| {
                // Dovoljno dugo da panika u bloku bude pre upisa.
                thread::sleep(Duration::from_millis(20));
                paid.store(price, Ordering::Relaxed);
            });
            panic!("prekid u bloku");
        });
    });
    assert!(result.is_err());
    paid.into_inner()
}
