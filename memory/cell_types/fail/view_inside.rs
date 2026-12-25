use std::cell::Cell;

pub fn run(text: &str) -> usize {
    let cell = Cell::new(String::from(text));
    let look = &cell;
    // Pogled na sam tekst, a ne na ćeliju.
    let inside: &mut String = look.get_mut();
    cell.set(String::new());
    inside.len()
}
