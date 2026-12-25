use std::cell::RefCell;
use std::thread;

thread_local! {
    static SEEN: RefCell<Vec<usize>> =
        RefCell::new(Vec::with_capacity(4));
}

fn mark(x: usize) {
    SEEN.with_borrow_mut(|seen| seen.push(x));
}

pub fn run(n: usize) -> usize {
    let other = thread::spawn(move || {
        // Tek ovde nastaje SEEN, i to samo za ovu nit.
        (1..=n).for_each(mark);
        SEEN.with_borrow(|seen| seen.len())
    });
    other.join().unwrap()
}
