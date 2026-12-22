pub fn run(words: &[&str]) -> String {
    let mut v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    // Na mestu 0 ostaje prazan String, koji ne drži ništa.
    let first = std::mem::take(&mut v[0]);
    format!("{first} {}", v.len())
}
