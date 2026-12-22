// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "exclusive": "fn add(words: &mut String) {\n    words.push('!');\n}\n\npub fn run(text: &str) -> String {\n    // Mesto za još jedan znak, da se tekst ne bi selio.\n    let mut s = String::with_capacity(text.len() + 1);\n    s.push_str(text);\n    add(&mut s);\n    s\n}\n",
  "shared": "fn count(words: &String) -> usize {\n    words.len()\n}\n\npub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let first = &s;\n    // Drugi pogled na istu vrednost, u isto vreme.\n    let n = count(&s);\n    format!(\"{first} {n}\")\n}\n",
  "dropped": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let first = &s;\n    // Tekst nestaje, a pogled na njega još treba.\n    drop(s);\n    format!(\"{first}!\")\n}\n",
  "local": "fn make<'a>(text: &str) -> &'a String {\n    let s = String::from(text);\n    // s nestaje na kraju ove funkcije.\n    &s\n}\n\npub fn run(text: &str) -> String {\n    let first = make(text);\n    format!(\"{first}!\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
