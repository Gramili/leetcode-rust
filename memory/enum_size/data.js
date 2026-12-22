// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boxed": "use std::mem::size_of_val;\n\npub fn run(n: u64) -> usize {\n    // Box nikad nije na adresi nula, pa nula znači None.\n    let pair = [Some(Box::new(n)), None];\n    size_of_val(&pair)\n}\n",
  "largest": "use std::mem::size_of_val;\n\npub enum Msg {\n    Stop,\n    Step(u8),\n    Big([u64; 2]),\n}\n\npub fn run(n: u64) -> usize {\n    // I Stop, koji ne nosi ništa, dobija mesto kao Big.\n    let three = [Msg::Stop, Msg::Step(n as u8), Msg::Big([n, n])];\n    size_of_val(&three)\n}\n",
  "niche": "use std::mem::size_of_val;\n\npub fn run(n: u64) -> usize {\n    // bool koristi samo 0 i 1, a u bajt staje 256 vrednosti.\n    let three = [Some(false), Some(n > 0), None];\n    size_of_val(&three)\n}\n",
  "number": "use std::mem::size_of_val;\n\npub fn run(n: u64) -> usize {\n    // Svaki u64 je već neki broj, pa za None nema slobodne vrednosti.\n    let pair = [Some(n), None];\n    size_of_val(&pair)\n}\n",
  "transmute": "pub fn run(n: u64) -> u64 {\n    let some = Some(n);\n    // SAFETY: nema je; ovo je primer onoga što ne sme da prođe.\n    unsafe { std::mem::transmute::<Option<u64>, u64>(some) }\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 7;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
