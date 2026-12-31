use std::collections::BTreeMap;

pub fn run(n: i32) -> i32 {
    // Prazna mapa ne traži ništa sa heap-a.
    let mut map = BTreeMap::new();
    for key in 1..=n {
        map.insert(key, key * 10);
    }
    map[&n]
}
