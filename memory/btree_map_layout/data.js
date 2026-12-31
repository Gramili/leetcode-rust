// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "big_values": "use std::collections::BTreeMap;\n\npub fn run(n: i32) -> usize {\n    let mut plain = BTreeMap::new();\n    plain.insert(n, [0u8; 1024]);\n    let mut boxed = BTreeMap::new();\n    boxed.insert(n, Box::new([0u8; 1024]));\n    // Koliko bajtova vrednost zauzima u samom čvoru.\n    size_of_val(&plain[&n]) + size_of_val(&boxed[&n])\n}\n",
  "lookup": "use std::collections::BTreeMap;\n\npub fn run(n: i32) -> i32 {\n    let mut map = BTreeMap::new();\n    for key in 1..=n {\n        map.insert(key, key * 10);\n    }\n    // Pogled na vrednost u samom čvoru, a ne kopija.\n    let found: Option<&i32> = map.get(&9);\n    found.copied().unwrap_or(0)\n}\n",
  "merging": "use std::collections::BTreeMap;\n\npub fn run(n: i32) -> i32 {\n    let mut map = BTreeMap::new();\n    for key in 1..=n {\n        map.insert(key, key * 10);\n    }\n    let mut gone = 0;\n    while map.len() > 11 {\n        // Skida se najveći ključ, dakle iz desnog lista.\n        gone += map.pop_last().map_or(0, |(_, value)| value);\n    }\n    gone\n}\n",
  "splitting": "use std::collections::BTreeMap;\n\npub fn run(n: i32) -> i32 {\n    // Prazna mapa ne traži ništa sa heap-a.\n    let mut map = BTreeMap::new();\n    for key in 1..=n {\n        map.insert(key, key * 10);\n    }\n    map[&n]\n}\n",
  "change_key": "use std::collections::BTreeMap;\n\npub fn run(n: i32) -> i32 {\n    let mut map = BTreeMap::new();\n    for key in 1..=n {\n        map.insert(key, key * 10);\n    }\n    for (key, value) in map.iter_mut() {\n        *value += 1;\n        *key += 50;\n    }\n    map[&51]\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 12;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
