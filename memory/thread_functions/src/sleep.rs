use std::thread;
use std::time::{Duration, Instant};

pub fn run(text: &str) -> String {
    let pause = Duration::from_millis(20);
    let start = Instant::now();
    let other = thread::spawn(move || thread::sleep(pause));
    // Spava samo druga nit; ova za to vreme radi.
    let n = text.len();
    other.join().unwrap();
    let enough = start.elapsed() >= pause;
    format!("{n} {enough}")
}
