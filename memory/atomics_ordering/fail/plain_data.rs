use std::sync::atomic::{AtomicBool, Ordering};
use std::{hint, thread};

pub fn run(price: u32) -> u32 {
    let mut data = 0;
    let ready = AtomicBool::new(false);
    thread::scope(|scope| {
        let other = scope.spawn(|| {
            while !ready.load(Ordering::Acquire) {
                hint::spin_loop();
            }
            data
        });
        data = price;
        ready.store(true, Ordering::Release);
        other.join().unwrap()
    })
}
