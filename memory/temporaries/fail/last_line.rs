use std::cell::RefCell;

pub fn run(text: &str) -> usize {
    let cell = RefCell::new(String::from(text));
    // Poslednji izraz, bez tačke i zareza na kraju.
    cell.borrow().len()
}
