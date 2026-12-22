use std::cell::RefCell;

pub fn run(text: &str) -> String {
    // Promenljiva nije mut, a sadržaj će se ipak promeniti.
    let cell = RefCell::new(String::from(text));
    let mut w = cell.borrow_mut();
    w.push('!');
    drop(w);
    cell.into_inner()
}
