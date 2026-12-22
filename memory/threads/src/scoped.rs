use std::thread;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    // scope čeka svoje niti, pa one smeju samo da pozajme s.
    let there = thread::scope(|scope| {
        let other = scope.spawn(|| s.len());
        other.join().unwrap()
    });
    format!("{s} {there}")
}
