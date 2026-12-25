use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;

thread_local! {
    // Atomski broj, da bi pogled uopšte smeo u drugu nit.
    static SEEN: AtomicUsize = const { AtomicUsize::new(0) };
}

fn peek(n: usize) -> &'static AtomicUsize {
    let mut out = None;
    SEEN.with(|seen| {
        seen.store(n, Ordering::Relaxed);
        out = Some(seen);
    });
    out.unwrap()
}

pub fn run(n: usize) -> usize {
    let other = thread::spawn(move || peek(n));
    let look = other.join().unwrap();
    look.load(Ordering::Relaxed)
}
