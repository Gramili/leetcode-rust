// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "array": "pub fn run(nums: [i32; 4]) -> String {\n    // Četiri broja stoje u samom okviru, bez heap-a.\n    let a = nums;\n    // Prepisuje se svih 16 bajtova.\n    let mut b = a;\n    b[0] = 0;\n    format!(\"{a:?} {b:?}\")\n}\n",
  "boxed": "use std::mem::size_of_val;\n\npub fn run(nums: [i32; 4]) -> String {\n    let mut v = Vec::with_capacity(6);\n    v.extend(nums);\n    let before = size_of_val(&v);\n    // Prazna mesta se vraćaju, a polje cap nestaje.\n    let b = v.into_boxed_slice();\n    let after = size_of_val(&b);\n    format!(\"{before} {after}\")\n}\n",
  "spare": "pub fn run(nums: [i32; 4]) -> String {\n    // Mesto za šest, a brojeva još nema.\n    let mut v = Vec::with_capacity(6);\n    v.extend(nums);\n    v.push(9);\n    format!(\"{} {}\", v.len(), v.capacity())\n}\n",
  "views": "fn sum(part: &[i32]) -> i32 {\n    // Ne zna ko je vlasnik, i to joj ne treba.\n    part.iter().sum()\n}\n\npub fn run(nums: [i32; 4]) -> String {\n    let a = nums;\n    let v = nums.to_vec();\n    let b: Box<[i32]> = Box::from(nums);\n    let x = sum(&a);\n    // Samo drugi i treći broj.\n    let y = sum(&v[1..3]);\n    let z = sum(&b);\n    format!(\"{x} {y} {z}\")\n}\n",
  "push_boxed": "pub fn run(nums: [i32; 4]) -> usize {\n    let mut b: Box<[i32]> = Box::from(nums);\n    // Nema praznog mesta, a ni metode koja bi ga tražila.\n    b.push(9);\n    b.len()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [4, 7, 9, 2];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
