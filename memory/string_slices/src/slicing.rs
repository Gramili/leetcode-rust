pub fn run(text: &str) -> String {
    let s = String::from(text);
    let end = s.find(' ').unwrap_or(s.len());
    // Adresa prvog bajta i dužina. Slova ostaju gde jesu.
    let word = &s[..end];
    let rest = &s[end..];
    format!("{} {}", word.len(), rest.len())
}
