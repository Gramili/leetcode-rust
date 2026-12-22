use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;

pub fn run(text: &str) -> String {
    let ready = Arc::new(AtomicBool::new(false));
    let flag = Arc::clone(&ready);
    let other = thread::spawn(move || {
        // Petlja, jer nit sme da se probudi i bez razloga.
        while !flag.load(Ordering::Acquire) {
            thread::park();
        }
        "budna"
    });
    ready.store(true, Ordering::Release);
    other.thread().unpark();
    let state = other.join().unwrap();
    format!("{text}: {state}")
}
