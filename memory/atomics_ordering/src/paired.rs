use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::{hint, thread};

pub fn run(price: u32) -> u32 {
    let data = AtomicU32::new(0);
    let ready = AtomicBool::new(false);
    thread::scope(|scope| {
        let other = scope.spawn(|| {
            // Acquire: ko vidi true, vidi i sve što je pre toga upisano.
            while !ready.load(Ordering::Acquire) {
                hint::spin_loop();
            }
            data.load(Ordering::Relaxed)
        });
        data.store(price, Ordering::Relaxed);
        // Release: uz zastavicu idu i svi raniji upisi ove niti.
        ready.store(true, Ordering::Release);
        other.join().unwrap()
    })
}
