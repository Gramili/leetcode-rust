use std::sync::mpsc;
use std::thread;

pub fn run(text: &str) -> usize {
    let (tx, rx) = mpsc::channel::<&str>();
    let other = thread::spawn(move || rx.recv().unwrap().len());
    let s = String::from(text);
    tx.send(&s).unwrap();
    other.join().unwrap()
}
