// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boxed": "/// Dva closure-a su dva tipa, a funkcija mora da vrati jedan.\nfn pick(text: &str) -> Box<dyn Fn(usize) -> usize> {\n    let s = String::from(text);\n    if s.len() > 3 {\n        Box::new(move |n| s.len() + n)\n    } else {\n        Box::new(move |n| s.len() * n)\n    }\n}\n\npub fn run(text: &str) -> usize {\n    let f = pick(text);\n    f(10)\n}\n",
  "by_mut": "pub fn run(text: &str) -> String {\n    let mut s = String::from(text);\n    // Poziv menja ono što closure čuva, pa se i on piše sa mut.\n    let mut cut = move || {\n        s.pop();\n        s.len()\n    };\n    let a = cut();\n    let b = cut();\n    format!(\"{a} {b}\")\n}\n",
  "by_ref": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Između crta je parametar, iza njih telo. Telo samo čita s.\n    let add = move |n: usize| s.len() + n;\n    let a = add(1);\n    let b = add(10);\n    format!(\"{a} {b}\")\n}\n",
  "by_value": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Telo vraća samu vrednost, a ne pogled na nju.\n    let give = move || s;\n    let given = give();\n    let n = given.len();\n    format!(\"{given} {n}\")\n}\n",
  "pointer": "fn double(n: usize) -> usize {\n    n * 2\n}\n\npub fn run(text: &str) -> usize {\n    // Closure koji ništa ne pamti sme da stane pored obične funkcije.\n    let steps: [fn(usize) -> usize; 2] = [double, |n| n + 1];\n    let mut size = text.len();\n    for step in steps {\n        size = step(size);\n    }\n    size\n}\n",
  "second_call": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let give = move || s;\n    let a = give();\n    // Posle prvog poziva nema više šta da se da.\n    let b = give();\n    format!(\"{a} {b}\")\n}\n",
  "wrong_bound": "/// Potpis najavljuje closure koji sme da se zove više puta.\nfn twice(make: impl Fn() -> String) -> usize {\n    let a = make();\n    let b = make();\n    a.len() + b.len()\n}\n\npub fn run(text: &str) -> usize {\n    let s = String::from(text);\n    let give = move || s;\n    twice(give)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
