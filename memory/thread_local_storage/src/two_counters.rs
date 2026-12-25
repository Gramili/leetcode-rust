use std::cell::Cell;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;

static ALL: AtomicUsize = AtomicUsize::new(0);
thread_local! {
    static MINE: Cell<usize> = const { Cell::new(0) };
}

/// Isti poziv povećava oba brojača.
fn hit() {
    ALL.fetch_add(1, Ordering::Relaxed);
    MINE.set(MINE.get() + 1);
}

pub fn run(n: usize) -> String {
    hit();
    let other = thread::spawn(move || {
        (0..n).for_each(|_| hit());
        MINE.get()
    });
    let there = other.join().unwrap();
    let all = ALL.load(Ordering::Relaxed);
    format!("{all} = {} + {there}", MINE.get())
}
