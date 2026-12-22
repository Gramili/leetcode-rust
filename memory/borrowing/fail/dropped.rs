pub fn run(text: &str) -> String {
    let s = String::from(text);
    let first = &s;
    // Tekst nestaje, a pogled na njega još treba.
    drop(s);
    format!("{first}!")
}
