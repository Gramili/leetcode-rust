pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Pogled u tekst čije je ime upravo zauzeo.
    let s = s.trim();
    format!("{s}!")
}
