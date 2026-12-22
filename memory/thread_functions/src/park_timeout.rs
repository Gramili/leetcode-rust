use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::{Duration, Instant};

pub fn run(text: &str) -> String {
    // U ovom primeru se niko ne javlja, pa istekne vreme.
    let ready = AtomicBool::new(false);
    let limit = Duration::from_millis(20);
    let start = Instant::now();
    while !ready.load(Ordering::Acquire) {
        let left = limit.saturating_sub(start.elapsed());
        if left.is_zero() {
            return format!("{text}: isteklo");
        }
        thread::park_timeout(left);
    }
    format!("{text}: stiglo")
}
