pub fn run(text: &str) -> String {
    let short = code_of(text);
    format!("{short}!")
}

// Izlazi vlasnik, a ne pogled.
fn code_of(text: &str) -> String {
    let mut s = text.to_uppercase();
    s.truncate(3);
    s
}
