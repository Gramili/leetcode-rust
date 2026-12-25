use std::mem;

pub fn run(text: &str) -> usize {
    let a = String::from(text);
    let b = String::from(text);
    let n = a.len() + b.len();
    // Oba poziva preuzmu vrednost, i oba imena prestaju da važe.
    drop(a);
    mem::forget(b);
    n
}
