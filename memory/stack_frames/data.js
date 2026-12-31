// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "handed_over": "pub fn run(n: i32) -> i32 {\n    let list: Vec<i32> = (1..=n).collect();\n    let back = doubled(list);\n    back.iter().sum()\n}\n\nfn doubled(mut items: Vec<i32>) -> Vec<i32> {\n    for x in &mut items {\n        *x *= 2;\n    }\n    // Vlasnik izlazi iz okvira pre nego što okvir nestane.\n    items\n}\n",
  "lost": "pub fn run(n: i32) -> i32 {\n    let price = n;\n    // Rezultat se vrati, ali ga ovde niko ne sačuva.\n    discount(price);\n    price\n}\n\nfn discount(mut price: i32) -> i32 {\n    price -= 5;\n    // Popust ne sme da spusti cenu ispod nule.\n    price.max(0)\n}\n",
  "passed_down": "pub fn run(n: i32) -> i32 {\n    let mut sum = n * 10;\n    checkout(&mut sum);\n    sum\n}\n\nfn checkout(total: &mut i32) {\n    let fee = 5;\n    // Ista adresa ide dalje, u još dublji okvir.\n    add(total, fee);\n}\n\nfn add(target: &mut i32, amount: i32) {\n    *target += amount;\n}\n",
  "two_calls": "pub fn run(n: i32) -> i32 {\n    let small = cost(n, 10);\n    // Prvi okvir je nestao, pa ovaj zauzima isto mesto.\n    let large = cost(n, 30);\n    large - small\n}\n\nfn cost(count: i32, price: i32) -> i32 {\n    let sum = count * price;\n    // Uz robu se plaća i dostava.\n    sum + 5\n}\n",
  "other_frame": "pub fn run(n: i32) -> i32 {\n    let price = 30;\n    // Napisana je unutra, ali ima svoj okvir.\n    fn cost(count: i32) -> i32 {\n        count * price\n    }\n    cost(n)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 8;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
