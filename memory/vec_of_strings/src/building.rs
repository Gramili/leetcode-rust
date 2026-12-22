pub fn run(words: &[&str]) -> usize {
    let mut v: Vec<String> = Vec::with_capacity(words.len());
    for w in words {
        // U niz ide adresa, dužina i kapacitet. Slova su posebno.
        v.push(w.to_string());
    }
    v.iter().map(|s| s.len()).sum()
}
