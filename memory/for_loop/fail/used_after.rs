pub fn run(words: &[&str]) -> String {
    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    let mut total = 0;
    for w in v {
        total += w.len();
    }
    // Petlja je preuzela ceo niz, pa v više ne postoji.
    format!("{total} {}", v.len())
}
