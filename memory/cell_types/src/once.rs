use std::cell::OnceCell;

pub fn run(text: &str) -> String {
    let cell = OnceCell::new();
    // Prazna je, pa se zatvorenje pozove i tekst se upiše.
    let a: &String = cell.get_or_init(|| String::from(text));
    // Puna je, pa se ovo zatvorenje ne poziva.
    let b = cell.get_or_init(|| String::from("drugi"));
    // Drugi upis ne prolazi: tekst se vraća kao Err.
    let late = cell.set(String::from("kasno")).is_err();
    format!("{a} {b} {late}")
}
