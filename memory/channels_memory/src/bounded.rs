use std::sync::mpsc;
use std::thread;

pub fn run(text: &str) -> usize {
    let (tx, rx) = mpsc::sync_channel(1);
    let s = String::from(text);
    let other = thread::spawn(move || {
        for _ in 0..3 {
            // Kad je red pun, nit ovde stoji dok se mesto ne oslobodi.
            tx.send(s.clone()).unwrap();
        }
    });
    let total = rx.iter().map(|one| one.len()).sum();
    other.join().unwrap();
    total
}
