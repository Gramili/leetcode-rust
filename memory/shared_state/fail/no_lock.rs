use std::sync::Arc;
use std::thread;

fn work(mine: [u32; 2], mut total: Arc<u32>) {
    for price in mine {
        let sum = &mut *total;
        *sum += price;
    }
}

pub fn run(orders: &[u32]) -> u32 {
    let parts = [[orders[0], orders[1]], [orders[2], orders[3]]];
    let total = Arc::new(0);
    let shared = Arc::clone(&total);
    let other = thread::spawn(move || work(parts[1], shared));
    work(parts[0], Arc::clone(&total));
    other.join().unwrap();
    *total
}
