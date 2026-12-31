// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "number_first": "pub fn run(nums: &[usize]) -> String {\n    let mut v = nums.to_vec();\n    // Prvo se pročita broj, pa se tek onda traži izmena.\n    let last = v.len() - 1;\n    v.swap(0, last);\n    let n = v.len();\n    Vec::push(&mut v, n);\n    format!(\"{v:?}\")\n}\n",
  "working": "pub fn run(nums: &[usize]) -> String {\n    let mut v = nums.to_vec();\n    // Metoda traži pravo izmene, a argument čita isti niz.\n    v.push(v.len());\n    format!(\"{v:?}\")\n}\n",
  "through_slice": "pub fn run(nums: &[usize]) -> String {\n    let mut v = nums.to_vec();\n    // Metoda swap pripada isečku, a ne Vec-u.\n    v.swap(0, v.len() - 1);\n    format!(\"{v:?}\")\n}\n",
  "two_writers": "pub fn run(nums: &[usize]) -> String {\n    let mut v = nums.to_vec();\n    // Argument ne čita niz, nego ga menja.\n    v.push(v.pop().unwrap_or(0));\n    format!(\"{v:?}\")\n}\n",
  "view_argument": "pub fn run(nums: &[usize]) -> String {\n    let mut v = nums.to_vec();\n    // Argument nije broj, nego pogled na isti niz.\n    v.extend_from_slice(&v);\n    format!(\"{v:?}\")\n}\n",
  "written_out": "pub fn run(nums: &[usize]) -> String {\n    let mut v = nums.to_vec();\n    // Isti poziv, samo je &mut napisano rukom.\n    Vec::push(&mut v, v.len());\n    format!(\"{v:?}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [4, 7, 2];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
