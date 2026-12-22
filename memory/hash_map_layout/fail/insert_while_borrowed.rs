use std::collections::HashMap;

pub fn run(words: &[&str]) -> usize {
    let mut map: HashMap<String, usize> = HashMap::new();
    for w in words {
        map.insert(w.to_string(), w.len());
    }
    let first = map.get(words[0]);
    // Ako je tabela puna, ovaj red je seli na drugo mesto.
    map.insert(String::from("nov"), 3);
    first.copied().unwrap_or(0)
}
