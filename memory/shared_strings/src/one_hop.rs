use std::rc::Rc;

pub fn run(text: &str) -> String {
    let two = Rc::new(String::from(text));
    let one: Rc<str> = Rc::from(text);
    // Ista slova, a put do njih nije isti.
    let equal = two.as_str() == &*one;
    format!("{} {} {equal}", size_of_val(&two), size_of_val(&one))
}
