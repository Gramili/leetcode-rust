use std::collections::HashMap;

/// Da li slova i vrednost prvog ključa ostaju na istoj adresi.
pub fn run(words: &[&str]) -> String {
    let mut map: HashMap<String, usize> = HashMap::new();
    for w in words {
        map.insert(w.to_string(), w.len());
    }
    let (key, room) = (words[0], map.capacity());
    // Dve gole adrese, samo za poređenje; preko njih se ne čita.
    let letters = map.get_key_value(key).map(|(k, _)| k.as_ptr());
    let place = map.get(key).map(|n| n as *const usize);
    map.insert(String::from("nov"), 3);
    let now = map.get_key_value(key).map(|(k, _)| k.as_ptr());
    let same_letters = now == letters;
    let same_place = map.get(key).map(|n| n as *const usize) == place;
    format!("{room} {} {same_letters} {same_place}", map.capacity())
}
