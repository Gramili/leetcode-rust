fn make<'a>(text: &str) -> &'a String {
    let s = String::from(text);
    // s nestaje na kraju ove funkcije.
    &s
}

pub fn run(text: &str) -> String {
    let first = make(text);
    format!("{first}!")
}
