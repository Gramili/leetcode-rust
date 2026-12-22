use std::thread;

pub fn run(text: &str) -> usize {
    let s = String::from(text);
    // Nova nit ima svoj stack. Slova ostaju gde jesu.
    let other = thread::spawn(move || s.len());
    other.join().unwrap()
}
