// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "alignment": "pub fn run(nums: &[u32]) -> String {\n    let v = nums.to_vec();\n    let before = v.as_ptr().addr();\n    // Opet 4 bajta, ali niz bajtova ima poravnanje 1.\n    let out: Vec<[u8; 4]> = v.into_iter().map(u32::to_le_bytes).collect();\n    let same = out.as_ptr().addr() == before;\n    format!(\"{} {same}\", out.capacity())\n}\n",
  "narrower": "pub fn run(nums: &[u32]) -> String {\n    // Cena i količina, uvek po tri komada.\n    let v: Vec<[u32; 2]> = nums.iter().map(|x| [*x, 3]).collect();\n    let before = v.as_ptr().addr();\n    // Iz svakog para od 8 bajtova ostaje jedan broj od 4.\n    let out: Vec<u32> = v.into_iter().map(|[p, q]| p * q).collect();\n    let same = out.as_ptr().addr() == before;\n    format!(\"{} {same}\", out.capacity())\n}\n",
  "same_size": "pub fn run(nums: &[u32]) -> String {\n    let v = nums.to_vec();\n    let before = v.as_ptr().addr();\n    // f32 ima 4 bajta i poravnanje 4, isto kao u32.\n    let out: Vec<f32> = v.into_iter().map(|x| x as f32 / 2.0).collect();\n    let same = out.as_ptr().addr() == before;\n    format!(\"{} {same}\", out.capacity())\n}\n",
  "wider": "pub fn run(nums: &[u32]) -> String {\n    let v = nums.to_vec();\n    let before = v.as_ptr().addr();\n    // u64 ima 8 bajtova, duplo više od onoga što se čita.\n    let out: Vec<u64> = v.into_iter().map(|x| u64::from(x) * 10).collect();\n    let same = out.as_ptr().addr() == before;\n    format!(\"{} {same}\", out.capacity())\n}\n",
  "view_of_the_source": "pub fn run(nums: &[u32]) -> u32 {\n    let v = nums.to_vec();\n    let first = &v[0];\n    // Rezultat sme da se upiše preko brojeva iz v.\n    let out: Vec<u32> = v.into_iter().map(|x| x * 10).collect();\n    *first + out[0]\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [3, 8, 5, 9];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
