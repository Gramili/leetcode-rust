pub fn run(words: &[&str]) -> String {
    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    // Niz bi ostao sa rupom na mestu 0.
    let first = v[0];
    format!("{first} {}", v.len())
}
