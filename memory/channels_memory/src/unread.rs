use std::sync::mpsc;
use std::thread;

pub fn run(text: &str) -> String {
    let (tx, rx) = mpsc::channel();
    let first = String::from(text);
    let second = first.clone();
    tx.send(first).unwrap();
    tx.send(second).unwrap();
    // Uzme jednu poruku i završi. Tada nestaje i rx.
    let other = thread::spawn(move || rx.recv().unwrap().len());
    let len = other.join().unwrap();
    let late = tx.send(String::new()).is_err();
    format!("{len} {late}")
}
