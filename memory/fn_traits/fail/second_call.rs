pub fn run(text: &str) -> String {
    let s = String::from(text);
    let give = move || s;
    let a = give();
    // Posle prvog poziva nema više šta da se da.
    let b = give();
    format!("{a} {b}")
}
