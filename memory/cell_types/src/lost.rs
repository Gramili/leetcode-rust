use std::cell::Cell;

pub fn run(text: &str) -> String {
    let cell = Cell::new(String::from(text));
    let (a, b) = (&cell, &cell);
    let mut first = a.take();
    first.push('!');
    // Tekst je još napolju, a neko drugi traži isto.
    let mut second = b.take();
    second.push('?');
    b.set(second);
    a.set(first);
    cell.into_inner()
}
