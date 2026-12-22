// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "growing": "/// Koliko puta se niz selio dok je primao n brojeva.\npub fn run(n: usize) -> usize {\n    let mut v: Vec<i32> = Vec::new();\n    let mut moves = 0;\n    for x in 1..=n as i32 {\n        // Pun niz mora u veće mesto pre nego što primi broj.\n        if v.len() == v.capacity() && !v.is_empty() {\n            moves += 1;\n        }\n        v.push(x);\n    }\n    moves\n}\n",
  "reserved": "/// Koliko puta se niz selio dok je primao n brojeva.\npub fn run(n: usize) -> usize {\n    // Mesto za svih n, traženo jednom.\n    let mut v: Vec<i32> = Vec::with_capacity(n);\n    let mut moves = 0;\n    for x in 1..=n as i32 {\n        if v.len() == v.capacity() {\n            moves += 1;\n        }\n        v.push(x);\n    }\n    moves\n}\n",
  "push_while_borrowed": "pub fn run(n: usize) -> i32 {\n    let mut v: Vec<i32> = (1..=n as i32).collect();\n    let first = &v[0];\n    // Ako je niz pun, ovaj red ga seli na drugo mesto.\n    v.push(0);\n    *first\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 5;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
