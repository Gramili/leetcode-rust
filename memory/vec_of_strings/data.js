// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "building": "pub fn run(words: &[&str]) -> usize {\n    let mut v: Vec<String> = Vec::with_capacity(words.len());\n    for w in words {\n        // U niz ide adresa, dužina i kapacitet. Slova su posebno.\n        v.push(w.to_string());\n    }\n    v.iter().map(|s| s.len()).sum()\n}\n",
  "cloning": "pub fn run(words: &[&str]) -> String {\n    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    // Kopira se niz, i još svaki tekst u njemu.\n    let copy = v.clone();\n    drop(v);\n    copy.join(\"+\")\n}\n",
  "taking": "pub fn run(words: &[&str]) -> String {\n    let mut v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    // Na mestu 0 ostaje prazan String, koji ne drži ništa.\n    let first = std::mem::take(&mut v[0]);\n    format!(\"{first} {}\", v.len())\n}\n",
  "moved_out": "pub fn run(words: &[&str]) -> String {\n    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    // Niz bi ostao sa rupom na mestu 0.\n    let first = v[0];\n    format!(\"{first} {}\", v.len())\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let words = [\"ana\", \"ivo\"];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&words);\n\n    println!(\"{words:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
