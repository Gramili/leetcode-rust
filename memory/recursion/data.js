// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "descent": "pub fn run(n: u64) -> u64 {\n    sum(n)\n}\n\nfn sum(n: u64) -> u64 {\n    if n == 0 {\n        return 0;\n    }\n    // Ovaj poziv čeka dok se onaj ispod ne završi.\n    let rest = sum(n - 1);\n    n + rest\n}\n",
  "looping": "pub fn run(n: u64) -> u64 {\n    let mut total = 0;\n    for i in 1..=n {\n        // Isto mesto se menja; nov okvir nije potreban.\n        total += i;\n    }\n    total\n}\n",
  "overflow": "pub fn run(n: u64) -> u64 {\n    // Ispravna funkcija, samo previše poziva odjednom.\n    sum(n * 1_000_000)\n}\n\nfn sum(n: u64) -> u64 {\n    if n == 0 {\n        return 0;\n    }\n    let rest = sum(n - 1);\n    n + rest\n}\n",
  "own_stack": "pub fn run(n: u64) -> u64 {\n    let mut wait = Vec::new();\n    let mut k = n;\n    // Silazak: umesto okvira, na heap ide samo broj.\n    while k > 0 {\n        wait.push(k);\n        k -= 1;\n    }\n    let mut total = 0;\n    // Povratak: skida se unazad od reda dodavanja.\n    while let Some(top) = wait.pop() {\n        total += top;\n    }\n    total\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
