pub fn run(text: &str) -> String {
    let short = code_of(text);
    format!("{short}!")
}

// Potpis kaže: rezultat je deo teksta koji je stigao.
fn code_of(text: &str) -> &str {
    let s = text.to_uppercase();
    &s[..s.len().min(3)]
}
