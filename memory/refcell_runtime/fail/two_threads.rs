use std::cell::RefCell;
use std::thread;

pub fn run(text: &str) -> String {
    let cell = RefCell::new(String::from(text));
    thread::scope(|scope| {
        // Druga nit bi menjala isti brojač u isto vreme.
        scope.spawn(|| cell.borrow_mut().push('!'));
        cell.borrow_mut().push('?');
    });
    cell.into_inner()
}
