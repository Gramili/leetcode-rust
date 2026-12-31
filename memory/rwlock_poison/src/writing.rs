use std::sync::{Arc, RwLock};
use std::thread;

struct Hall {
    free: u32,
    sold: u32,
}

fn sell(hall: &RwLock<Hall>, k: u32) {
    // Čeka dok nestane i poslednji čitalac.
    let mut h = hall.write().unwrap();
    h.free -= k;
    h.sold += k;
}

pub fn run(n: u32) -> String {
    let hall = Arc::new(RwLock::new(Hall { free: n, sold: 0 }));
    let shared = Arc::clone(&hall);
    let view = hall.read().unwrap();
    let other = thread::spawn(move || sell(&shared, 2));
    let before = view.free;
    // Bez ovog reda bi join čekao zauvek.
    drop(view);
    other.join().unwrap();
    let after = hall.read().unwrap();
    format!("{before} pa {}, prodato {}", after.free, after.sold)
}
