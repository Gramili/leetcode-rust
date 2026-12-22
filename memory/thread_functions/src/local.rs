use std::cell::Cell;
use std::thread;

thread_local! {
    static COUNT: Cell<usize> = const { Cell::new(0) };
}

pub fn run(text: &str) -> String {
    COUNT.set(text.len());
    // Isto ime, ali svaka nit ima svoje mesto.
    let other = thread::spawn(|| COUNT.get());
    let there = other.join().unwrap();
    let here = COUNT.get();
    format!("{here} {there}")
}
