use std::sync::{Arc, Mutex};
use std::thread;

fn work(mine: [u32; 2], total: Arc<Mutex<u32>>) {
    // Ceo račun je na sopstvenom stack-u, bez brave.
    let own: u32 = mine.iter().sum();
    // Brava traje samo koliko i ovaj red.
    *total.lock().unwrap() += own;
}

pub fn run(orders: &[u32]) -> u32 {
    let parts = [[orders[0], orders[1]], [orders[2], orders[3]]];
    let total = Arc::new(Mutex::new(0));
    let shared = Arc::clone(&total);
    let other = thread::spawn(move || work(parts[1], shared));
    work(parts[0], Arc::clone(&total));
    other.join().unwrap();
    let sum = total.lock().unwrap();
    *sum
}
