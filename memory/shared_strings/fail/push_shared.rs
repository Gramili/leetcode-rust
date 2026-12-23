use std::rc::Rc;

pub fn run(text: &str) -> String {
    let mut a: Rc<str> = Rc::from(text);
    let b = Rc::clone(&a);
    a.push('!');
    format!("{a} {b}")
}
