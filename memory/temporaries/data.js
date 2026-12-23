// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "arguments": "fn total(a: &str, b: &str) -> usize {\n    a.len() + b.len()\n}\n\npub fn run(text: &str) -> String {\n    // Dva teksta postoje samo da bi funkcija imala šta da pogleda.\n    let n = total(&String::from(text), &String::from(\"Ana\"));\n    format!(\"{text} {n}\")\n}\n",
  "extended": "pub fn run(text: &str) -> String {\n    // Znak & je odmah iza =, pa vrednost živi koliko i s.\n    let s = &String::from(text);\n    let n = s.len();\n    format!(\"{s} {n}\")\n}\n",
  "if_let": "use std::cell::RefCell;\n\npub fn run(text: &str) -> String {\n    let cell: RefCell<Option<String>> = RefCell::new(None);\n    // Ako je već upisano, pročitaj; ako nije, upiši.\n    let n = if let Some(old) = cell.borrow().as_ref() {\n        old.len()\n    } else {\n        *cell.borrow_mut() = Some(String::from(text));\n        text.len()\n    };\n    format!(\"{text} {n}\")\n}\n",
  "one_line": "pub fn run(text: &str) -> String {\n    // Međurezultat nema ime, i niko ga posle ovog reda ne vidi.\n    let ends = text.to_uppercase().ends_with('A');\n    format!(\"{text} {ends}\")\n}\n",
  "last_line": "use std::cell::RefCell;\n\npub fn run(text: &str) -> usize {\n    let cell = RefCell::new(String::from(text));\n    // Poslednji izraz, bez tačke i zareza na kraju.\n    cell.borrow().len()\n}\n",
  "too_late": "pub fn run(text: &str) -> usize {\n    // Tekst bez imena nestaje na kraju ovog reda.\n    let s = String::from(text).as_str();\n    s.len()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
