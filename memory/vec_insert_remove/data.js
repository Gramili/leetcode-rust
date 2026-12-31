// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "drained": "pub fn run(at: usize) -> String {\n    let mut v = vec![10, 20, 30, 40, 50];\n    let mut out = v.drain(at..at + 2);\n    let first = out.next();\n    // Tek ovde se ostatak pomera, jednom za oba broja.\n    drop(out);\n    format!(\"{first:?} {v:?}\")\n}\n",
  "inserted": "pub fn run(at: usize) -> String {\n    let mut v = Vec::with_capacity(8);\n    v.extend([10, 20, 30, 40, 50]);\n    let before = v.as_ptr();\n    // Ima slobodnog mesta, pa se blok ne menja.\n    v.insert(at, 5);\n    let same = v.as_ptr() == before;\n    format!(\"{v:?} {same}\")\n}\n",
  "removed": "pub fn run(at: usize) -> String {\n    let mut v = vec![10, 20, 30, 40, 50];\n    // Na ovom mestu je sada 40.\n    let place = 3;\n    let gone = v.remove(at);\n    format!(\"{gone} {}\", v[place])\n}\n",
  "swapped": "pub fn run(at: usize) -> String {\n    let mut v = vec![10, 20, 30, 40, 50];\n    // Na upražnjeno mesto dolazi poslednji broj.\n    let gone = v.swap_remove(at);\n    format!(\"{gone} {v:?}\")\n}\n",
  "push_while_draining": "pub fn run(at: usize) -> i32 {\n    let mut v = vec![10, 20, 30, 40, 50];\n    let out = v.drain(at..at + 2);\n    // Vađenje još nije gotovo.\n    v.push(60);\n    out.sum()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let index = 1;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(index);\n\n    println!(\"{index} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
