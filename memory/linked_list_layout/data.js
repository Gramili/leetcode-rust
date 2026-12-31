// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "contiguous": "/// Isti brojevi i isti zbir, u jednom bloku.\npub fn run(values: &[i32]) -> i32 {\n    let v = values.to_vec();\n    let mut sum = 0;\n    for x in &v {\n        // Sledeći je uvek četiri bajta dalje.\n        sum += x;\n    }\n    sum\n}\n",
  "in_order": "use std::collections::LinkedList;\n\n/// Zbir liste koja je punjena redom.\npub fn run(values: &[i32]) -> i32 {\n    let mut list = LinkedList::new();\n    for &x in values {\n        // Jedan nov čvor, dakle jedan nov blok na heap-u.\n        list.push_back(x);\n    }\n    let mut sum = 0;\n    for x in &list {\n        // Gde je sledeći, zna tek čvor koji je upravo pročitan.\n        sum += x;\n    }\n    sum\n}\n",
  "joined": "use std::collections::LinkedList;\n\n/// Prvo parni, pa neparni. Red unutar grupe ostaje isti.\npub fn run(values: &[i32]) -> String {\n    let mut even = LinkedList::new();\n    let mut odd = LinkedList::new();\n    for &x in values {\n        // Obe liste rastu naizmenično, kako brojevi stižu.\n        let list = if x % 2 == 0 { &mut even } else { &mut odd };\n        list.push_back(x);\n    }\n    // Koliko god da ih je, prevezuje se samo jedan spoj.\n    even.append(&mut odd);\n    format!(\"{even:?}, odd: {}\", odd.len())\n}\n",
  "middle": "use std::collections::LinkedList;\n\n/// Nula u sredinu liste, bez pomeranja ijednog člana.\npub fn run(values: &[i32]) -> String {\n    let mut list = LinkedList::new();\n    // Po jedan blok za svaki član, kao u prvom programu.\n    list.extend(values);\n    // Do mesta reza se dolazi hodanjem, od bližeg kraja.\n    let mut rest = list.split_off(values.len() / 2);\n    list.push_back(0);\n    // Spajanje samo prevezuje: ništa se ne prepisuje.\n    list.append(&mut rest);\n    format!(\"{list:?}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let values = [3, 8, 5, 6];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&values);\n\n    println!(\"{values:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "obilazak": [
   {
    "n": 100,
    "in_order": 124.1,
    "contiguous": 13.1,
    "middle": 123.9,
    "joined": 124.1,
    "middle_list": 143.1,
    "middle_vec": 28.5,
    "append_list": 9.4,
    "append_vec": 14.6
   },
   {
    "n": 1000,
    "in_order": 1294.4,
    "contiguous": 86.2,
    "middle": 1350.7,
    "joined": 1447.4,
    "middle_list": 1280.1,
    "middle_vec": 141.1,
    "append_list": 27.2,
    "append_vec": 14.3
   },
   {
    "n": 10000,
    "in_order": 19876.6,
    "contiguous": 919.2,
    "middle": 92042.5,
    "joined": 48053.8,
    "middle_list": 24193.2,
    "middle_vec": 1199.6,
    "append_list": 20.2,
    "append_vec": 204.2
   },
   {
    "n": 100000,
    "in_order": 211193.5,
    "contiguous": 13279.2,
    "middle": 2205121.1,
    "joined": 480340.3,
    "middle_list": 265900.5,
    "middle_vec": 14026.7,
    "append_list": 31.3,
    "append_vec": 1451.2
   },
   {
    "n": 1000000,
    "in_order": 3717084.2,
    "contiguous": 142116.7,
    "middle": 81090815,
    "joined": 7978030.8,
    "middle_list": 4361862.2,
    "middle_vec": 211823.1,
    "append_list": 65,
    "append_vec": 15927.9
   }
  ]
 },
 "concepts": []
};
