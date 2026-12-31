use std::collections::BTreeMap;

pub fn run(n: i32) -> i32 {
    let mut map = BTreeMap::new();
    for key in 1..=n {
        map.insert(key, key * 10);
    }
    let mut gone = 0;
    while map.len() > 11 {
        // Skida se najveći ključ, dakle iz desnog lista.
        gone += map.pop_last().map_or(0, |(_, value)| value);
    }
    gone
}
