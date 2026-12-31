use std::collections::BTreeMap;

pub fn run(n: i32) -> i32 {
    let mut map = BTreeMap::new();
    for key in 1..=n {
        map.insert(key, key * 10);
    }
    for (key, value) in map.iter_mut() {
        *value += 1;
        *key += 50;
    }
    map[&51]
}
