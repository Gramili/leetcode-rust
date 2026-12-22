use std::rc::Rc;

pub fn run(text: &str) -> String {
    let mut a = Rc::new(String::from(text));
    let b = Rc::clone(&a);
    // Izmena preko a bi promenila i ono što b vidi.
    a.push('!');
    format!("{a} {b}")
}
