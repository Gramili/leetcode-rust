use std::cell::RefCell;

pub fn run(text: &str) -> String {
    let cell = RefCell::new(String::from(text));
    let look = cell.borrow();
    // Prevodi se bez primedbe, a pada kad stigne dovde.
    cell.borrow_mut().push('!');
    format!("{look}")
}
