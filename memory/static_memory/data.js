// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copied": "pub fn run(n: usize) -> String {\n    let word = \"glasno\";\n    // Slova u programu se ne menjaju, pa se prvo prepišu.\n    let mut s = word[..n].to_string();\n    s.push('!');\n    s\n}\n",
  "counter": "use std::sync::atomic::{AtomicUsize, Ordering};\n\n// Jedno mesto za ceo program, od početka do kraja.\nstatic CALLS: AtomicUsize = AtomicUsize::new(0);\n\nfn call() {\n    CALLS.fetch_add(1, Ordering::Relaxed);\n}\n\npub fn run(n: usize) -> usize {\n    let before = CALLS.load(Ordering::Relaxed);\n    for _ in 0..n {\n        call();\n    }\n    CALLS.load(Ordering::Relaxed) - before\n}\n",
  "literal": "pub fn run(n: usize) -> &'static str {\n    // Slova su deo programa. Na heap-u se ne traži ništa.\n    let word = \"glasno\";\n    let same = word;\n    &same[..n]\n}\n",
  "plain_static": "static CALLS: usize = 0;\n\npub fn run(n: usize) -> usize {\n    // Dve niti bi mogle da upisuju u isto mesto odjednom.\n    CALLS += n;\n    CALLS\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
