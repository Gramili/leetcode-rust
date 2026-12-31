use std::sync::{Arc, RwLock};
use std::thread;

struct Hall {
    free: u32,
    sold: u32,
}

fn sell(hall: &RwLock<Hall>, k: u32) {
    let mut h = hall.write().unwrap();
    h.sold += k;
    // Kad traženo premaši slobodno, panika je baš između dva upisa.
    h.free = h.free.checked_sub(k).expect("nema mesta");
}

pub fn run(n: u32) -> String {
    let hall = Arc::new(RwLock::new(Hall { free: n, sold: 0 }));
    let shared = Arc::clone(&hall);
    let other = thread::spawn(move || sell(&shared, n + 1));
    // Panika druge niti stiže kao vrednost, i ovde se zanemari.
    let failed = other.join().is_err();
    let h = hall.read().unwrap();
    format!("{failed}: {} i {}", h.free, h.sold)
}
