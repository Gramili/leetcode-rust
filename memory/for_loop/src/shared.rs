pub fn run(words: &[&str]) -> String {
    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    let mut total = 0;
    // w je pogled na element; niz ostaje ceo.
    for w in &v {
        total += w.len();
    }
    format!("{total} {}", v.len())
}
