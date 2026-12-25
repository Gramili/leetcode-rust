// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cleared": "pub fn run(n: usize) -> usize {\n    let mut sum = 0;\n    let mut v: Vec<usize> = Vec::new();\n    for len in [n, 1, n] {\n        // Dužina pada na 0, a blok ostaje.\n        v.clear();\n        v.extend(1..=len);\n        sum += v.iter().sum::<usize>();\n    }\n    sum\n}\n",
  "fresh": "pub fn run(n: usize) -> usize {\n    let mut sum = 0;\n    for len in [n, 1, n] {\n        // Nov niz u svakom krugu, i nov blok na heap-u.\n        let v: Vec<usize> = (1..=len).collect();\n        sum += v.iter().sum::<usize>();\n    }\n    sum\n}\n",
  "shrunk": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = (1..=n).collect();\n    v.clear();\n    v.push(7);\n    let before = v.capacity();\n    // Traži se da kapacitet padne na dužinu.\n    v.shrink_to_fit();\n    before - v.capacity()\n}\n",
  "taken": "use std::mem;\n\npub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = (1..=n).collect();\n    // Blok odlazi sa brojevima, a u v ostaje prazan niz.\n    let done = mem::take(&mut v);\n    let left = v.capacity();\n    // Sledeći krug zato opet traži memoriju.\n    v.push(7);\n    done.len() + left\n}\n",
  "view_from_last_round": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = Vec::new();\n    let mut first: &[usize] = &[];\n    for from in [1, 50] {\n        v.clear();\n        v.extend(from..from + n);\n        // Pamti se pogled na prvi krug, a ne brojevi.\n        if first.is_empty() {\n            first = &v;\n        }\n    }\n    first.iter().sum()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 5;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
