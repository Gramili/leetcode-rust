pub fn run(words: &[&str]) -> String {
    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    let mut longest = String::new();
    for w in v {
        // w je vlasnik; ako se ne sačuva, nestaje posle prolaza.
        if w.len() > longest.len() {
            longest = w;
        }
    }
    longest
}
