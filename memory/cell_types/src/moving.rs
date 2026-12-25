use std::cell::Cell;

pub fn run(text: &str) -> String {
    let cell = Cell::new(String::from(text));
    let look = &cell;
    // Tekst izlazi, a u ćeliji ostaje prazan String.
    let mut s = look.take();
    s.push('!');
    // Tekst se vraća, a prazan String nestaje.
    look.set(s);
    cell.into_inner()
}
