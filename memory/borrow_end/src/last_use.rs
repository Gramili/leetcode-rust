pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    let view = s.as_str();
    let n = view.len();
    // Blok traje, ali view se više nigde ne pominje.
    s.push('!');
    format!("{s} {n}")
}
