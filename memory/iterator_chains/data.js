// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "collecting": "pub fn run(nums: &[i32]) -> String {\n    let v = nums.to_vec();\n    // Koliko ih uđe, toliko i izađe: mesto se traži tačno.\n    let all: Vec<i32> = v.iter().map(|x| x * 2).collect();\n    // Koliko će ih proći, ne zna se unapred.\n    let big: Vec<i32> = all.iter().copied().filter(|x| *x > 9).collect();\n    format!(\"{} {}\", all.capacity(), big.capacity())\n}\n",
  "lazy": "pub fn run(nums: &[i32]) -> String {\n    let v = nums.to_vec();\n    let limit = 9;\n    // Samo struktura na stack-u; još ništa nije računato.\n    let mut it = v.iter().map(|x| x * 2).filter(|x| *x > limit);\n    // Svaki poziv povuče tek onoliko brojeva koliko mora.\n    let a = it.next();\n    let b = it.next();\n    format!(\"{a:?} {b:?}\")\n}\n",
  "reusing": "pub fn run(nums: &[i32]) -> String {\n    let v = nums.to_vec();\n    // Samo adresa, da se na kraju uporedi.\n    let before = v.as_ptr();\n    // Lanac je sada vlasnik brojeva, a v više ne važi.\n    let it = v.into_iter().filter(|x| *x > 4);\n    let big: Vec<i32> = it.collect();\n    format!(\"{} {}\", big.capacity(), big.as_ptr() == before)\n}\n",
  "push_while_waiting": "pub fn run(nums: &[i32]) -> i32 {\n    let mut v = nums.to_vec();\n    // Ništa još nije pročitano, ali lanac već gleda u v.\n    let it = v.iter().map(|x| x * 2);\n    v.push(7);\n    it.sum()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [3, 8, 5, 9, 1];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
