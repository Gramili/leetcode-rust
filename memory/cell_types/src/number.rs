use std::cell::Cell;

pub fn run(text: &str) -> String {
    // Promenljiva nije mut, a broj u njoj će se ipak menjati.
    let len = Cell::new(text.len());
    let a = &len;
    let b = &len;
    a.set(a.get() + 1);
    b.set(b.get() * 2);
    format!("{} {}", a.get(), b.get())
}
