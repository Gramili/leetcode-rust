// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_index": "pub fn run(nums: &[i32]) -> String {\n    let mut v = nums.to_vec();\n    // Drugo mesto se sazna tek iz podataka.\n    let to = v[0] as usize % v.len();\n    match v.get_disjoint_mut([0, to]) {\n        Ok([a, b]) => {\n            *b += *a;\n            *a = 0;\n        }\n        // Ista dva broja: to nisu dva mesta, nego jedno.\n        Err(_) => return String::from(\"isto mesto\"),\n    }\n    format!(\"{v:?}\")\n}\n",
  "halves": "pub fn run(nums: &[i32]) -> String {\n    let mut v = nums.to_vec();\n    let mid = v.len() / 2;\n    // Jedna pozajmica celog niza, a iz nje dva dela.\n    let (left, right) = v.split_at_mut(mid);\n    left[0] += right[0];\n    // Mesta u desnom delu se broje od nule.\n    right[0] = 0;\n    format!(\"{v:?}\")\n}\n",
  "pieces": "pub fn run(nums: &[i32]) -> String {\n    let mut v = nums.to_vec();\n    let mut parts = v.chunks_mut(2);\n    // Oba komada su živa u isto vreme.\n    if let (Some(a), Some(b)) = (parts.next(), parts.next()) {\n        a.swap_with_slice(b);\n    }\n    // Ono što nije dato stoji u iteratoru.\n    if let Some(rest) = parts.next() {\n        rest[0] = 0;\n    }\n    format!(\"{v:?}\")\n}\n",
  "two_threads": "use std::thread;\n\npub fn run(nums: &[i32]) -> String {\n    let mut v = nums.to_vec();\n    let mid = v.len() / 2;\n    let (left, right) = v.split_at_mut(mid);\n    // Svaka nit dobija svoj deo. Brava nije potrebna.\n    thread::scope(|scope| {\n        scope.spawn(move || left.sort());\n        scope.spawn(move || right.sort());\n    });\n    format!(\"{v:?}\")\n}\n",
  "two_ranges": "pub fn run(nums: &[i32]) -> String {\n    let mut v = nums.to_vec();\n    let mid = v.len() / 2;\n    let left = &mut v[..mid];\n    // Drugi deo, a prevodilac vidi samo: opet ceo v.\n    let right = &mut v[mid..];\n    left[0] += right[0];\n    format!(\"{v:?}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [4, 7, 9, 2, 5];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
