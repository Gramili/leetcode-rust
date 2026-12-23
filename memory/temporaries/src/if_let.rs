use std::cell::RefCell;

pub fn run(text: &str) -> String {
    let cell: RefCell<Option<String>> = RefCell::new(None);
    // Ako je već upisano, pročitaj; ako nije, upiši.
    let n = if let Some(old) = cell.borrow().as_ref() {
        old.len()
    } else {
        *cell.borrow_mut() = Some(String::from(text));
        text.len()
    };
    format!("{text} {n}")
}
