use std::thread;

pub fn run(text: &str) -> usize {
    let mut total = 0;
    thread::scope(|scope| {
        scope.spawn(|| total += text.len());
        scope.spawn(|| total += 1);
    });
    total
}
