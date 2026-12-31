use std::cell::RefCell;

pub fn run(text: &str) -> String {
    let cell = RefCell::new(String::from(text));
    let look = cell.borrow();
    // Čuvar više nema ime, pa izgleda kao da ga nema.
    let look = look.len();
    cell.borrow_mut().push('!');
    format!("{} {look}", cell.borrow())
}
