// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "lost": "use std::cell::Cell;\n\npub fn run(text: &str) -> String {\n    let cell = Cell::new(String::from(text));\n    let (a, b) = (&cell, &cell);\n    let mut first = a.take();\n    first.push('!');\n    // Tekst je još napolju, a neko drugi traži isto.\n    let mut second = b.take();\n    second.push('?');\n    b.set(second);\n    a.set(first);\n    cell.into_inner()\n}\n",
  "moving": "use std::cell::Cell;\n\npub fn run(text: &str) -> String {\n    let cell = Cell::new(String::from(text));\n    let look = &cell;\n    // Tekst izlazi, a u ćeliji ostaje prazan String.\n    let mut s = look.take();\n    s.push('!');\n    // Tekst se vraća, a prazan String nestaje.\n    look.set(s);\n    cell.into_inner()\n}\n",
  "number": "use std::cell::Cell;\n\npub fn run(text: &str) -> String {\n    // Promenljiva nije mut, a broj u njoj će se ipak menjati.\n    let len = Cell::new(text.len());\n    let a = &len;\n    let b = &len;\n    a.set(a.get() + 1);\n    b.set(b.get() * 2);\n    format!(\"{} {}\", a.get(), b.get())\n}\n",
  "once": "use std::cell::OnceCell;\n\npub fn run(text: &str) -> String {\n    let cell = OnceCell::new();\n    // Prazna je, pa se zatvorenje pozove i tekst se upiše.\n    let a: &String = cell.get_or_init(|| String::from(text));\n    // Puna je, pa se ovo zatvorenje ne poziva.\n    let b = cell.get_or_init(|| String::from(\"drugi\"));\n    // Drugi upis ne prolazi: tekst se vraća kao Err.\n    let late = cell.set(String::from(\"kasno\")).is_err();\n    format!(\"{a} {b} {late}\")\n}\n",
  "view_inside": "use std::cell::Cell;\n\npub fn run(text: &str) -> usize {\n    let cell = Cell::new(String::from(text));\n    let look = &cell;\n    // Pogled na sam tekst, a ne na ćeliju.\n    let inside: &mut String = look.get_mut();\n    cell.set(String::new());\n    inside.len()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"mapa\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
