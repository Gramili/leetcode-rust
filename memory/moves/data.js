// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cloning": "pub fn run(text: &str) -> String {\n    let a = String::from(text);\n    // Traži se nova memorija i prepisuju se slova.\n    let mut b = a.clone();\n    b.push('?');\n    format!(\"{a} {b}\")\n}\n",
  "copying": "pub fn run(text: &str) -> String {\n    let a = text.len();\n    // Broj je Copy: prepiše se, i oba ostaju upotrebljiva.\n    let mut b = a;\n    b += 1;\n    format!(\"{a} {b}\")\n}\n",
  "moving": "pub fn run(text: &str) -> String {\n    let a = String::from(text);\n    // Vlasništvo prelazi na b. Slova se ne prepisuju.\n    let b = a;\n    format!(\"{b}!\")\n}\n",
  "use_after_move": "pub fn run(text: &str) -> String {\n    let a = String::from(text);\n    let b = a;\n    // Vlasnik je sada b, pa a više ne sme da se čita.\n    format!(\"{a} {b}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
