// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "inline_const": "pub fn run(n: i32) -> i32 {\n    // U bloku const mora sve da se izračuna pri prevođenju.\n    let limit: &'static i32 = const { &double(5) };\n    n.min(*limit)\n}\n\nconst fn double(x: i32) -> i32 {\n    2 * x\n}\n",
  "promoted": "pub fn run(n: i32) -> i32 {\n    let limit = limit();\n    n.min(*limit)\n}\n\n// Pogled izlazi iz funkcije, a petica nije ni čija lokalna.\npub fn limit() -> &'static i32 {\n    &5\n}\n",
  "call": "pub fn run(n: i32) -> i32 {\n    let limit: &'static i32 = &double(5);\n    n.min(*limit)\n}\n\n// const fn sme da se izračuna i pri prevođenju, ali ne mora.\nconst fn double(x: i32) -> i32 {\n    2 * x\n}\n",
  "thread": "pub fn run(n: i32) -> i32 {\n    let limit = 5;\n    let view = &limit;\n    // Nit sme da radi i pošto se run vrati.\n    let other = std::thread::spawn(move || n.min(*view));\n    other.join().unwrap()\n}\n",
  "variable": "pub fn run(n: i32) -> i32 {\n    let limit = limit();\n    n.min(*limit)\n}\n\npub fn limit() -> &'static i32 {\n    // Ista petica, samo sa imenom.\n    let x = 5;\n    &x\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 7;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
