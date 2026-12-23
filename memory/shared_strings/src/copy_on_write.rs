use std::rc::Rc;

pub fn run(text: &str) -> String {
    let mut a: Rc<str> = Rc::from(text);
    let b = Rc::clone(&a);
    // Vlasnika je dva, pa a prvo dobije svoju kopiju.
    let letters = Rc::make_mut(&mut a);
    letters.make_ascii_uppercase();
    format!("{a} {b}")
}
