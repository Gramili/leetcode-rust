// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "as_written": "use std::mem::size_of_val;\n\n// Polja ostaju ovim redom, kao u jeziku C.\n#[repr(C)]\npub struct Item {\n    pub on: bool,\n    pub id: u64,\n    pub lv: u8,\n}\n\npub fn run(n: usize) -> usize {\n    let one = Item {\n        on: true,\n        id: 7,\n        lv: 2,\n    };\n    let size = size_of_val(&one);\n    size * n\n}\n",
  "by_size": "use std::mem::size_of_val;\n\n// Isto pravilo, a najveće polje je premešteno na početak.\n#[repr(C)]\npub struct Item {\n    pub id: u64,\n    pub on: bool,\n    pub lv: u8,\n}\n\npub fn run(n: usize) -> usize {\n    let one = Item {\n        id: 7,\n        on: true,\n        lv: 2,\n    };\n    let size = size_of_val(&one);\n    size * n\n}\n",
  "rust_order": "use std::mem::size_of_val;\n\n// Bez repr: redosled u memoriji bira prevodilac.\n#[derive(Clone, Copy)]\npub struct Item {\n    pub on: bool,\n    pub id: u64,\n    pub lv: u8,\n}\n\npub fn run(n: usize) -> usize {\n    let one = Item {\n        on: true,\n        id: 7,\n        lv: 2,\n    };\n    let all = vec![one; n];\n    size_of_val(&all[..])\n}\n",
  "packed": "// Bez praznih bajtova: polja su zbijena jedno uz drugo.\n#[repr(C, packed)]\npub struct Item {\n    pub on: bool,\n    pub id: u64,\n    pub lv: u8,\n}\n\npub fn run(n: usize) -> usize {\n    let one = Item { on: true, id: 7, lv: 2 };\n    let look = &one.id;\n    n * (*look as usize)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
