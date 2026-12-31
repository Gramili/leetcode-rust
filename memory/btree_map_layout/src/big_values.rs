use std::collections::BTreeMap;

pub fn run(n: i32) -> usize {
    let mut plain = BTreeMap::new();
    plain.insert(n, [0u8; 1024]);
    let mut boxed = BTreeMap::new();
    boxed.insert(n, Box::new([0u8; 1024]));
    // Koliko bajtova vrednost zauzima u samom čvoru.
    size_of_val(&plain[&n]) + size_of_val(&boxed[&n])
}
