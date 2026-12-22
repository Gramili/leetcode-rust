use std::rc::Rc;

pub fn run(text: &str) -> String {
    let a = Rc::new(String::from(text));
    let b = Rc::clone(&a);
    let two = Rc::strong_count(&a);
    // Jedan vlasnik manje. Tekst ostaje, jer ga b još drži.
    drop(a);
    let one = Rc::strong_count(&b);
    format!("{two} {one}")
}
