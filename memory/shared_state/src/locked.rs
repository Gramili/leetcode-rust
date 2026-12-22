use std::sync::{Arc, Mutex};
use std::thread;

fn work(mine: [u32; 2], total: Arc<Mutex<u32>>) {
    for price in mine {
        // Ako je brava zauzeta, nit ovde čeka.
        let mut sum = total.lock().unwrap();
        *sum += price;
    } // kraj prolaza otpušta bravu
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
