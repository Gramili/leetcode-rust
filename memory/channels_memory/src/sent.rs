use std::sync::mpsc;
use std::thread;

pub fn run(text: &str) -> String {
    let (tx, rx) = mpsc::channel::<String>();
    let other = thread::spawn(move || {
        let got = rx.recv().unwrap();
        // Gde su slova, i koliko ih je.
        (got.as_ptr() as usize, got.len())
    });
    let s = String::from(text);
    let before = s.as_ptr() as usize;
    tx.send(s).unwrap();
    let (after, len) = other.join().unwrap();
    format!("{len} {}", before == after)
}
