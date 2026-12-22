use std::sync::Arc;
use std::thread;

pub fn run(text: &str) -> String {
    let a = Arc::new(String::from(text));
    let b = Arc::clone(&a);
    // U nit odlazi b, a ovde ostaje a. Tekst je jedan.
    let other = thread::spawn(move || b.len());
    let here = a.len();
    let there = other.join().unwrap();
    format!("{here} {there} {}", Arc::strong_count(&a))
}
