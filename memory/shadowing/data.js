// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "assigned": "pub fn run(text: &str) -> String {\n    let mut s = String::from(text);\n    let n = s.len();\n    // Bez reči let: ista promenljiva, nova vrednost.\n    s = String::from(\"kraj\");\n    format!(\"{s} {n}\")\n}\n",
  "guard": "use std::cell::RefCell;\n\npub fn run(text: &str) -> String {\n    let cell = RefCell::new(String::from(text));\n    let look = cell.borrow();\n    // Čuvar više nema ime, pa izgleda kao da ga nema.\n    let look = look.len();\n    cell.borrow_mut().push('!');\n    format!(\"{} {look}\", cell.borrow())\n}\n",
  "hidden": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Isto ime dobija broj. Tekst zbog toga nije pušten.\n    let s = s.len();\n    let twice = 2 * s;\n    format!(\"{s} {twice}\")\n}\n",
  "in_loop": "pub fn run(text: &str) -> String {\n    let count = 0;\n    let mut out = String::with_capacity(16);\n    for letter in text.trim().chars() {\n        // Trebalo je da broji slova: 1, 2, 3...\n        let count = count + 1;\n        out.push(char::from(b'0' + count));\n        out.push(letter);\n    }\n    format!(\"{out} {count}\")\n}\n",
  "view": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Pogled u tekst čije je ime upravo zauzeo.\n    let s = s.trim();\n    format!(\"{s}!\")\n}\n",
  "other_type": "pub fn run(text: &str) -> String {\n    let mut s = String::from(text);\n    // Ovde nedostaje let.\n    s = s.len();\n    format!(\"{s}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"  luk \");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
