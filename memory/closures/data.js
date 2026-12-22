// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "changing": "pub fn run(text: &str) -> usize {\n    let mut total = 0;\n    // Pamti adresu sa pravom izmene.\n    let mut add = |w: &str| total += w.len();\n    add(text);\n    add(\"!\");\n    total\n}\n",
  "looking": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Pamti samo adresu promenljive s.\n    let longer = |n: usize| s.len() > n;\n    let a = longer(3);\n    let b = longer(6);\n    format!(\"{s} {a} {b}\")\n}\n",
  "owning": "fn make(text: &str) -> impl Fn() -> usize {\n    let s = String::from(text);\n    // Vlasnik slova postaje closure, pa s ne nestaje sa okvirom.\n    move || s.len()\n}\n\npub fn run(text: &str) -> usize {\n    let size = make(text);\n    let once = size();\n    once + size()\n}\n",
  "escaping": "fn make(text: &str) -> impl Fn() -> usize {\n    let s = String::from(text);\n    // Bez move pamti adresu promenljive koja ovde nestaje.\n    || s.len()\n}\n\npub fn run(text: &str) -> usize {\n    let size = make(text);\n    size()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
