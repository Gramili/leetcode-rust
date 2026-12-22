use std::collections::HashMap;

pub fn run(words: &[&str]) -> usize {
    // Prazna mapa ne traži ništa na heap-u.
    let mut map: HashMap<String, usize> = HashMap::new();
    for w in words {
        // Slova ključa dobijaju svoje mesto, van tabele.
        let key = w.to_string();
        map.insert(key, w.len());
    }
    map.len()
}
