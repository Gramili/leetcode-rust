use std::sync::{Arc, RwLock};
use std::thread;

struct Hall {
    free: u32,
    sold: u32,
}

fn per_sold(hall: &RwLock<Hall>) -> u32 {
    let h = hall.read().unwrap();
    // Još ništa nije prodato, pa je ovo deljenje nulom.
    h.free / h.sold
}

pub fn run(n: u32) -> String {
    let hall = Arc::new(RwLock::new(Hall { free: n, sold: 0 }));
    let shared = Arc::clone(&hall);
    let other = thread::spawn(move || per_sold(&shared));
    let failed = other.join().is_err();
    let mut h = hall.write().unwrap();
    h.free -= 2;
    h.sold += 2;
    format!("{failed}: {} i {}", h.free, h.sold)
}
