use std::sync::mpsc::{self, Sender};
use std::thread;

fn work(mine: [u32; 2], tx: Sender<u32>) {
    let own: u32 = mine.iter().sum();
    tx.send(own).unwrap();
}

pub fn run(orders: &[u32]) -> u32 {
    let parts = [[orders[0], orders[1]], [orders[2], orders[3]]];
    let (tx, rx) = mpsc::channel();
    let first = tx.clone();
    thread::spawn(move || work(parts[0], first));
    thread::spawn(move || work(parts[1], tx));
    let mut total = 0;
    // Petlja staje kad nestane i poslednji koji šalje.
    for own in &rx {
        total += own;
    }
    total
}
