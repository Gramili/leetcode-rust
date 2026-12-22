use std::cell::RefCell;

pub fn run(text: &str) -> String {
    let cell = RefCell::new(String::from(text));
    // Dva čitaoca odjednom su dozvoljena.
    let a = cell.borrow();
    let b = cell.borrow();
    let both = a.len() + b.len();
    drop(a);
    drop(b);
    let free = cell.try_borrow_mut().is_ok();
    format!("{both} {free}")
}
