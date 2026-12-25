// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "contiguous": "use std::collections::VecDeque;\n\npub fn run(k: i32) -> String {\n    let mut q = VecDeque::with_capacity(4);\n    q.extend([1, 2, 3, 4]);\n    for x in 5..5 + k {\n        // Najstariji izlazi, a novi staje na njegovo mesto.\n        q.pop_front();\n        q.push_back(x);\n    }\n    // Od dva dela jedan, u istom bloku.\n    let all = q.make_contiguous();\n    all.sort_by(|a, b| b.cmp(a));\n    format!(\"{q:?}\")\n}\n",
  "front": "use std::collections::VecDeque;\n\npub fn run(k: i32) -> String {\n    let mut q = VecDeque::with_capacity(4);\n    q.push_back(5);\n    for x in 1..=k {\n        // Hitni idu ispred svih.\n        q.push_front(10 * x);\n    }\n    // Greška: uzet je samo prvi od dva dela.\n    let part: i32 = q.as_slices().0.iter().sum();\n    let all: i32 = q.iter().sum();\n    format!(\"{part} {all}\")\n}\n",
  "growing": "use std::collections::VecDeque;\n\npub fn run(k: i32) -> String {\n    let mut q = VecDeque::with_capacity(4);\n    q.extend([1, 2, 3, 4]);\n    for x in 5..5 + k {\n        q.pop_front();\n        q.push_back(x);\n    }\n    // Sva četiri mesta su zauzeta, a stiže još jedan.\n    q.push_back(9);\n    let (first, second) = q.as_slices();\n    format!(\"{first:?} {second:?}\")\n}\n",
  "ring": "use std::collections::VecDeque;\n\npub fn run(k: i32) -> String {\n    let mut q = VecDeque::with_capacity(4);\n    q.extend([1, 2, 3, 4]);\n    for _ in 0..k {\n        // Pomeri se samo početak. Brojevi ostaju gde jesu.\n        q.pop_front();\n    }\n    for x in 5..5 + k {\n        q.push_back(x);\n    }\n    let (first, second) = q.as_slices();\n    format!(\"{first:?} {second:?}\")\n}\n",
  "one_slice": "use std::collections::VecDeque;\n\nfn total(part: &[i32]) -> i32 {\n    part.iter().sum()\n}\n\npub fn run(k: i32) -> i32 {\n    let mut q = VecDeque::with_capacity(4);\n    q.extend([1, 2, 3, 4]);\n    for x in 5..5 + k {\n        q.pop_front();\n        q.push_back(x);\n    }\n    // Kod Vec-a ovaj zapis daje isečak svih elemenata.\n    total(&q[..])\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 2;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
