pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    // Ovde nedostaje let.
    s = s.len();
    format!("{s}")
}
