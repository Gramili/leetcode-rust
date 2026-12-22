use std::collections::HashMap;

/// Kapacitet pre i posle upisa ključa koji već postoji.
pub fn run(words: &[&str]) -> String {
    let mut map: HashMap<String, usize> = HashMap::new();
    for w in words {
        map.insert(w.to_string(), w.len());
    }
    let room = map.capacity();
    // Isti tekst kao prvi ključ, ali nov String.
    let again = words[0].to_string();
    let old = map.insert(again, 9);
    format!("{room} {} {old:?}", map.capacity())
}
