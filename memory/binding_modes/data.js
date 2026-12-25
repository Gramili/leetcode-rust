// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_mut": "pub fn run(text: &str) -> String {\n    let mut order: Option<(String, u32)> = Some((String::from(text), 2));\n    // I if let koristi isto pravilo kao match.\n    if let Some((name, count)) = &mut order {\n        name.push('!');\n        // Bez zvezdice bi se menjala adresa, a ne broj.\n        *count += 1;\n    }\n    format!(\"{order:?}\")\n}\n",
  "by_shared": "pub fn run(text: &str) -> String {\n    let order: Option<(String, u32)> = Some((String::from(text), 2));\n    // Isti obrazac, a oba imena su sada pogledi.\n    let size = match &order {\n        Some((name, count)) => name.len() + *count as usize,\n        None => 0,\n    };\n    // Ništa nije odneto, pa cela vrednost i dalje važi.\n    format!(\"{size} {order:?}\")\n}\n",
  "by_value": "pub fn run(text: &str) -> String {\n    let order: Option<(String, u32)> = Some((String::from(text), 2));\n    // Bez znaka & obrazac uzima ono što nađe.\n    match order {\n        Some((name, count)) => format!(\"{name} x{count}\"),\n        None => String::from(\"prazno\"),\n    }\n}\n",
  "written_out": "pub fn run(text: &str) -> String {\n    let order: Option<(String, u32)> = Some((String::from(text), 2));\n    let look = &order;\n    // Zvezdica stiže do same vrednosti, pa svako ime kaže svoje.\n    match *look {\n        Some((ref name, mut count)) => {\n            // Menja se kopija, a ne broj u porudžbini.\n            count += 1;\n            format!(\"{name} x{count}, {look:?}\")\n        }\n        None => String::from(\"prazno\"),\n    }\n}\n",
  "stolen": "fn label(order: &Option<(String, u32)>) -> String {\n    match *order {\n        // Bez reči ref ovo ime traži vlasništvo nad tekstom.\n        Some((name, count)) => format!(\"{name} x{count}\"),\n        None => String::from(\"prazno\"),\n    }\n}\n\npub fn run(text: &str) -> String {\n    let order = Some((String::from(text), 2));\n    format!(\"{} {order:?}\", label(&order))\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
