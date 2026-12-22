use std::cell::RefCell;

pub fn run(text: &str) -> String {
    let cell = RefCell::new(String::from(text));
    let look = cell.borrow();
    // Pitanje umesto zahteva: odgovor je Err, a ne panika.
    let busy = cell.try_borrow_mut().is_err();
    drop(look);
    let free = cell.try_borrow_mut().is_ok();
    format!("{busy} {free}")
}
