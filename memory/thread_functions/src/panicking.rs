use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;

struct Note(Arc<AtomicBool>);

impl Drop for Note {
    fn drop(&mut self) {
        // Da li ovo brišemo zato što je nit u panici?
        self.0.store(thread::panicking(), Ordering::Release);
    }
}

pub fn run(text: &str) -> String {
    let seen = Arc::new(AtomicBool::new(false));
    let note = Note(Arc::clone(&seen));
    let other = thread::spawn(move || {
        let _note = note;
        panic!("namerno");
    });
    let failed = other.join().is_err();
    format!("{text} {failed} {}", seen.load(Ordering::Acquire))
}
