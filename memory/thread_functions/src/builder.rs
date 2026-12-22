use std::thread;

pub fn run(text: &str) -> String {
    let other = thread::Builder::new()
        .name(String::from(text))
        .stack_size(256 * 1024)
        .spawn(|| thread::current().name().map(String::from))
        // Za razliku od thread::spawn, ovde se vidi ako nit ne nastane.
        .expect("sistem nije napravio nit");
    let name = other.join().unwrap().unwrap_or_default();
    format!("nit {name}")
}
