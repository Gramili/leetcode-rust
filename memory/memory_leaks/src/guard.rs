use std::cell::Cell;
use std::mem;

/// Jedno zauzeto mesto; kad nestane, mesto se vraća.
struct Seat<'a> {
    taken: &'a Cell<u32>,
}

impl<'a> Seat<'a> {
    fn new(taken: &'a Cell<u32>) -> Self {
        taken.set(taken.get() + 1);
        Seat { taken }
    }
}

impl Drop for Seat<'_> {
    fn drop(&mut self) {
        self.taken.set(self.taken.get() - 1);
    }
}

pub fn run(text: &str) -> String {
    let taken = Cell::new(0);
    let first = Seat::new(&taken);
    let second = Seat::new(&taken);
    drop(first);
    // Nema ničeg na heap-u, a ipak nešto ostaje zauzeto.
    mem::forget(second);
    format!("{text} {}", taken.get())
}
