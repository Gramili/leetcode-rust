// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "consuming": "pub fn run(words: &[&str]) -> String {\n    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    let mut longest = String::new();\n    for w in v {\n        // w je vlasnik; ako se ne sačuva, nestaje posle prolaza.\n        if w.len() > longest.len() {\n            longest = w;\n        }\n    }\n    longest\n}\n",
  "mutable": "pub fn run(words: &[&str]) -> String {\n    let mut v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    // w sme da menja element na mestu.\n    for w in &mut v {\n        w.push('!');\n    }\n    v.join(\" \")\n}\n",
  "shared": "pub fn run(words: &[&str]) -> String {\n    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    let mut total = 0;\n    // w je pogled na element; niz ostaje ceo.\n    for w in &v {\n        total += w.len();\n    }\n    format!(\"{total} {}\", v.len())\n}\n",
  "used_after": "pub fn run(words: &[&str]) -> String {\n    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();\n    let mut total = 0;\n    for w in v {\n        total += w.len();\n    }\n    // Petlja je preuzela ceo niz, pa v više ne postoji.\n    format!(\"{total} {}\", v.len())\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let words = [\"ana\", \"ivo\"];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&words);\n\n    println!(\"{words:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
