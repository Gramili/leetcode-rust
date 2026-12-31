use std::sync::{Arc, RwLock};
use std::thread;

struct Hall {
    free: u32,
    sold: u32,
}

fn look(hall: &RwLock<Hall>) -> u32 {
    let h = hall.read().unwrap();
    h.free
}

pub fn run(n: u32) -> String {
    let hall = Arc::new(RwLock::new(Hall { free: n, sold: 0 }));
    let shared = Arc::clone(&hall);
    let mine = hall.read().unwrap();
    let other = thread::spawn(move || look(&shared));
    // Ova nit čeka drugu, a mine i dalje drži bravu.
    let seen = other.join().unwrap();
    format!("{seen} i {}, prodato {}", mine.free, mine.sold)
}
