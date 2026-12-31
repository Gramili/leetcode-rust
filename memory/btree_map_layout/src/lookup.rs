use std::collections::BTreeMap;

pub fn run(n: i32) -> i32 {
    let mut map = BTreeMap::new();
    for key in 1..=n {
        map.insert(key, key * 10);
    }
    // Pogled na vrednost u samom čvoru, a ne kopija.
    let found: Option<&i32> = map.get(&9);
    found.copied().unwrap_or(0)
}
