use std::sync::{Arc, PoisonError, RwLock};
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
    let failed = other.join().is_err();
    // Greška nosi čuvara: brava je već uzeta.
    let mut h = hall.write().unwrap_or_else(PoisonError::into_inner);
    // Ukupno mesta je n, pa se prodato izračuna iz slobodnog.
    h.sold = n - h.free;
    drop(h);
    hall.clear_poison();
    sell(&hall, 2);
    let h = hall.read().unwrap();
    format!("{failed}: {} i {}", h.free, h.sold)
}
