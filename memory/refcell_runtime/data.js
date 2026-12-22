// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "asking": "use std::cell::RefCell;\n\npub fn run(text: &str) -> String {\n    let cell = RefCell::new(String::from(text));\n    let look = cell.borrow();\n    // Pitanje umesto zahteva: odgovor je Err, a ne panika.\n    let busy = cell.try_borrow_mut().is_err();\n    drop(look);\n    let free = cell.try_borrow_mut().is_ok();\n    format!(\"{busy} {free}\")\n}\n",
  "panicking": "use std::cell::RefCell;\n\npub fn run(text: &str) -> String {\n    let cell = RefCell::new(String::from(text));\n    let look = cell.borrow();\n    // Prevodi se bez primedbe, a pada kad stigne dovde.\n    cell.borrow_mut().push('!');\n    format!(\"{look}\")\n}\n",
  "reading": "use std::cell::RefCell;\n\npub fn run(text: &str) -> String {\n    let cell = RefCell::new(String::from(text));\n    // Dva čitaoca odjednom su dozvoljena.\n    let a = cell.borrow();\n    let b = cell.borrow();\n    let both = a.len() + b.len();\n    drop(a);\n    drop(b);\n    let free = cell.try_borrow_mut().is_ok();\n    format!(\"{both} {free}\")\n}\n",
  "writing": "use std::cell::RefCell;\n\npub fn run(text: &str) -> String {\n    // Promenljiva nije mut, a sadržaj će se ipak promeniti.\n    let cell = RefCell::new(String::from(text));\n    let mut w = cell.borrow_mut();\n    w.push('!');\n    drop(w);\n    cell.into_inner()\n}\n",
  "two_threads": "use std::cell::RefCell;\nuse std::thread;\n\npub fn run(text: &str) -> String {\n    let cell = RefCell::new(String::from(text));\n    thread::scope(|scope| {\n        // Druga nit bi menjala isti brojač u isto vreme.\n        scope.spawn(|| cell.borrow_mut().push('!'));\n        cell.borrow_mut().push('?');\n    });\n    cell.into_inner()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"mapa\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
