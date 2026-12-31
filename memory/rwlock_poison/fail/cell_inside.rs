use std::cell::Cell;
use std::sync::{Arc, RwLock};
use std::thread;

// Cell se menja i kroz običan pogled, pa se čini da je read dovoljan.
fn count(views: &RwLock<Cell<u32>>) {
    let v = views.read().unwrap();
    v.set(v.get() + 1);
}

pub fn run(n: u32) -> u32 {
    let views = Arc::new(RwLock::new(Cell::new(n)));
    let shared = Arc::clone(&views);
    let other = thread::spawn(move || count(&shared));
    count(&views);
    other.join().unwrap();
    let v = views.read().unwrap();
    v.get()
}
