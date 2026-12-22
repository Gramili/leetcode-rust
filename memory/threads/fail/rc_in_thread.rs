use std::rc::Rc;
use std::thread;

pub fn run(text: &str) -> usize {
    let a = Rc::new(String::from(text));
    let b = Rc::clone(&a);
    // Dve niti bi menjale isti običan brojač.
    let other = thread::spawn(move || b.len());
    a.len() + other.join().unwrap()
}
