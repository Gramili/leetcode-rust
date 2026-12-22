use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::Duration;

pub fn run(text: &str) -> String {
    let stop = Arc::new(AtomicBool::new(false));
    let flag = Arc::clone(&stop);
    let other = thread::Builder::new()
        .name(String::from(text))
        .spawn(move || {
            while !flag.load(Ordering::Acquire) {
                // Ovde bi išao posao koji se ponavlja, pa pauza.
                thread::park_timeout(Duration::from_secs(60));
            }
            let me = thread::current();
            format!("{} je stala", me.name().unwrap_or("nit"))
        })
        .expect("sistem nije napravio nit");
    stop.store(true, Ordering::Release);
    other.thread().unpark();
    other.join().unwrap()
}
