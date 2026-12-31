// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_between": "pub fn run(text: &str) -> String {\n    let mut s = String::with_capacity(16);\n    for i in 1..=2 {\n        // Nov tekst, samo da bi odmah bio prepisan i pušten.\n        let part = format!(\"{text}{i};\");\n        s.push_str(&part);\n    }\n    s\n}\n",
  "joined": "pub fn run(text: &str) -> String {\n    // Tri pogleda na stack-u. Nijedno slovo još nije prepisano.\n    let parts = [text, \", \", text];\n    parts.concat()\n}\n",
  "plus": "pub fn run(text: &str) -> String {\n    let mut a = String::with_capacity(8);\n    a.push_str(text);\n    // Levi tekst se preuzima, a desni se samo pročita.\n    let b = a + \", \";\n    b + text\n}\n",
  "with_format": "pub fn run(text: &str) -> String {\n    let a = String::from(text);\n    // a se samo čita, i posle ovoga i dalje važi.\n    let twice = format!(\"{a}, {a}\");\n    drop(a);\n    twice\n}\n",
  "written": "use std::fmt::Write;\n\npub fn run(text: &str) -> String {\n    let mut s = String::with_capacity(16);\n    for i in 1..=2 {\n        // Isti zapis kao za format!, a piše se pravo u s.\n        write!(s, \"{text}{i};\").expect(\"upis u String uvek uspe\");\n    }\n    s\n}\n",
  "two_views": "pub fn run(text: &str) -> String {\n    let hello = \"Zdravo, \";\n    // Ni levo ni desno nije vlasnik nekog bloka.\n    hello + text\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
