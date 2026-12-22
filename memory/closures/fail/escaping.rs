fn make(text: &str) -> impl Fn() -> usize {
    let s = String::from(text);
    // Bez move pamti adresu promenljive koja ovde nestaje.
    || s.len()
}

pub fn run(text: &str) -> usize {
    let size = make(text);
    size()
}
