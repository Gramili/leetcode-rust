// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "at_compile_time": "/// Do koliko kg, i cena u dinarima.\nconst PRICES: &[(u32, u32)] = &[(2, 300), (10, 700), (20, 1100)];\n\n// Izračuna je prevodilac. U programu od nje ne ostane ništa.\nconst _: () = assert!(rising(PRICES), \"granice moraju da rastu\");\n\n/// Da li je svaka granica veća od prethodne.\nconst fn rising(rows: &[(u32, u32)]) -> bool {\n    let mut i = 1;\n    // U const fn ne može for, pa se broji ručno.\n    while i < rows.len() {\n        if rows[i - 1].0 >= rows[i].0 {\n            return false;\n        }\n        i += 1;\n    }\n    true\n}\n\n/// Cena za paket: prvi red u koji paket staje.\npub fn price(kg: u32) -> Option<u32> {\n    let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;\n    Some(row.1)\n}\n",
  "at_runtime": "/// Do koliko kg, i cena u dinarima.\nconst PRICES: &[(u32, u32)] = &[(2, 300), (10, 700), (20, 1100)];\n\n/// Cena za paket: prvi red u koji paket staje.\npub fn price(kg: u32) -> Option<u32> {\n    // Provera se izvrši kad neko prvi put zatraži cenu.\n    let rising = PRICES.is_sorted_by(|a, b| a.0 < b.0);\n    assert!(rising, \"granice moraju da rastu\");\n    let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;\n    Some(row.1)\n}\n",
  "comment": "/// Do koliko kg, i cena u dinarima.\n// VAŽNO: redovi moraju da idu od najmanje granice ka najvećoj!\nconst PRICES: &[(u32, u32)] = &[(2, 300), (10, 700), (20, 1100)];\n\n/// Cena za paket: prvi red u koji paket staje.\npub fn price(kg: u32) -> Option<u32> {\n    let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;\n    Some(row.1)\n}\n"
 },
 "bench": {},
 "concepts": []
};
