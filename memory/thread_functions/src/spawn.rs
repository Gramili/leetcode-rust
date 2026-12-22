use std::thread;

pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    let other = thread::spawn(move || {
        s.push('!');
        s
    });
    // join čeka kraj niti i predaje ono što je ona vratila.
    other.join().unwrap()
}
