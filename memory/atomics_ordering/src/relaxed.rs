use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::{hint, thread};

pub fn run(price: u32) -> u32 {
    let data = AtomicU32::new(0);
    let ready = AtomicBool::new(false);
    thread::scope(|scope| {
        let other = scope.spawn(|| {
            while !ready.load(Ordering::Relaxed) {
                hint::spin_loop();
            }
            // Zastavica se vidi. O broju to ne govori ništa.
            data.load(Ordering::Relaxed)
        });
        data.store(price, Ordering::Relaxed);
        ready.store(true, Ordering::Relaxed);
        other.join().unwrap()
    })
}
