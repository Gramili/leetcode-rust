use std::thread;

/// Tekst koji treba do kraja programa.
fn load(text: &str) -> &'static str {
    let boxed: Box<str> = Box::from(text);
    // Vlasnik se troši, a ostaje pogled bez roka.
    Box::leak(boxed)
}

pub fn run(text: &str) -> usize {
    let name = load(text);
    // Nit traži 'static: ne zna se koliko će da živi.
    let other = thread::spawn(move || name.len());
    name.len() + other.join().unwrap()
}
