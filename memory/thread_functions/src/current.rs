use std::thread;

pub fn run(text: &str) -> String {
    let here = thread::current().id();
    let other = thread::spawn(|| {
        let me = thread::current();
        (me.id(), me.name().is_none())
    });
    let (there, unnamed) = other.join().unwrap();
    format!("{text} {} {unnamed}", here != there)
}
