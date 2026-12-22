// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "moving": "use std::thread;\n\npub fn run(text: &str) -> usize {\n    let s = String::from(text);\n    // Nova nit ima svoj stack. Slova ostaju gde jesu.\n    let other = thread::spawn(move || s.len());\n    other.join().unwrap()\n}\n",
  "scoped": "use std::thread;\n\npub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // scope čeka svoje niti, pa one smeju samo da pozajme s.\n    let there = thread::scope(|scope| {\n        let other = scope.spawn(|| s.len());\n        other.join().unwrap()\n    });\n    format!(\"{s} {there}\")\n}\n",
  "sharing": "use std::sync::Arc;\nuse std::thread;\n\npub fn run(text: &str) -> String {\n    let a = Arc::new(String::from(text));\n    let b = Arc::clone(&a);\n    // U nit odlazi b, a ovde ostaje a. Tekst je jedan.\n    let other = thread::spawn(move || b.len());\n    let here = a.len();\n    let there = other.join().unwrap();\n    format!(\"{here} {there} {}\", Arc::strong_count(&a))\n}\n",
  "rc_in_thread": "use std::rc::Rc;\nuse std::thread;\n\npub fn run(text: &str) -> usize {\n    let a = Rc::new(String::from(text));\n    let b = Rc::clone(&a);\n    // Dve niti bi menjale isti običan brojač.\n    let other = thread::spawn(move || b.len());\n    a.len() + other.join().unwrap()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
