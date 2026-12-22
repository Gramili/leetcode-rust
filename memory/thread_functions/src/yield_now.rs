use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;

pub fn run(text: &str) -> String {
    let ready = Arc::new(AtomicBool::new(false));
    let flag = Arc::clone(&ready);
    let other = thread::spawn(move || flag.store(true, Ordering::Release));
    while !ready.load(Ordering::Acquire) {
        // Prepusti jezgro nekom drugom, pa probaj opet.
        thread::yield_now();
    }
    other.join().unwrap();
    format!("{text}: spremno")
}
