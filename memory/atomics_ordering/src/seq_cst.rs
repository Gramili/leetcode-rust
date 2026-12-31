use std::sync::atomic::{AtomicU32, Ordering};
use std::thread;

pub fn run(price: u32) -> u32 {
    let mine = AtomicU32::new(0);
    let yours = AtomicU32::new(0);
    let (here, there) = thread::scope(|scope| {
        let other = scope.spawn(|| {
            yours.store(price, Ordering::SeqCst);
            mine.load(Ordering::SeqCst)
        });
        mine.store(price, Ordering::SeqCst);
        let here = yours.load(Ordering::SeqCst);
        (here, other.join().unwrap())
    });
    // Bar jedna je videla tuđu cenu, pa je veći broj uvek cena.
    here.max(there)
}
