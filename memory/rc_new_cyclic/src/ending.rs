use std::cell::Cell;
use std::rc::{Rc, Weak};

pub struct Job<'a> {
    id: u64,
    me: Weak<Job<'a>>,
    last: &'a Cell<u64>,
}

impl Drop for Job<'_> {
    fn drop(&mut self) {
        // Vlasnika više nema, iako &self još postoji.
        if self.me.upgrade().is_none() {
            self.last.set(self.id);
        }
    }
}

pub fn run(n: u64) -> String {
    let last = Cell::new(0);
    let job = Rc::new_cyclic(|me| {
        let me = me.clone();
        Job {
            id: n,
            me,
            last: &last,
        }
    });
    // Kopija slabe veze, van posla.
    let other = job.me.clone();
    drop(job);
    let gone = other.upgrade().is_none();
    format!("{} {gone}", last.get())
}
