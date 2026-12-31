// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_columns": "/// Četiri broja po 16 bajtova. Početak je deljiv sa 64,\n/// pa je svaki red tabele tačno jedna keš linija.\n#[repr(align(64))]\npub struct Row(pub [u128; 4]);\n\n/// Prvi red je 1, 2, 3, 4, drugi 5, 6, 7, 8, i tako redom.\npub fn build(rows: usize) -> Vec<Row> {\n    let row = |r| Row([4 * r + 1, 4 * r + 2, 4 * r + 3, 4 * r + 4]);\n    (0..rows as u128).map(row).collect()\n}\n\npub fn sum(table: &[Row]) -> u128 {\n    let mut total = 0;\n    for col in 0..4 {\n        // Sledeći broj iste kolone je 64 bajta dalje.\n        for row in table {\n            total += row.0[col];\n        }\n    }\n    total\n}\n\npub fn run(rows: usize) -> u128 {\n    let table = build(rows);\n    sum(&table)\n}\n",
  "by_rows": "/// Četiri broja po 16 bajtova. Početak je deljiv sa 64,\n/// pa je svaki red tabele tačno jedna keš linija.\n#[repr(align(64))]\npub struct Row(pub [u128; 4]);\n\n/// Prvi red je 1, 2, 3, 4, drugi 5, 6, 7, 8, i tako redom.\npub fn build(rows: usize) -> Vec<Row> {\n    let row = |r| Row([4 * r + 1, 4 * r + 2, 4 * r + 3, 4 * r + 4]);\n    (0..rows as u128).map(row).collect()\n}\n\npub fn sum(table: &[Row]) -> u128 {\n    let mut total = 0;\n    for row in table {\n        // Četiri broja iste linije, jedan za drugim.\n        for cell in &row.0 {\n            total += cell;\n        }\n    }\n    total\n}\n\npub fn run(rows: usize) -> u128 {\n    let table = build(rows);\n    sum(&table)\n}\n",
  "column_totals": "/// Četiri broja po 16 bajtova. Početak je deljiv sa 64,\n/// pa je svaki red tabele tačno jedna keš linija.\n#[repr(align(64))]\npub struct Row(pub [u128; 4]);\n\n/// Prvi red je 1, 2, 3, 4, drugi 5, 6, 7, 8, i tako redom.\npub fn build(rows: usize) -> Vec<Row> {\n    let row = |r| Row([4 * r + 1, 4 * r + 2, 4 * r + 3, 4 * r + 4]);\n    (0..rows as u128).map(row).collect()\n}\n\n/// Najveći zbir kolone, a tabela se čita po redovima.\npub fn largest(table: &[Row]) -> u128 {\n    let mut totals = [0; 4];\n    for row in table {\n        // Po jedan sabirak u svaki od četiri zbira.\n        for (total, cell) in totals.iter_mut().zip(&row.0) {\n            *total += cell;\n        }\n    }\n    totals.into_iter().fold(0, u128::max)\n}\n\npub fn run(rows: usize) -> u128 {\n    let table = build(rows);\n    largest(&table)\n}\n",
  "first_column": "/// Četiri broja po 16 bajtova. Početak je deljiv sa 64,\n/// pa je svaki red tabele tačno jedna keš linija.\n#[repr(align(64))]\npub struct Row(pub [u128; 4]);\n\n/// Prvi red je 1, 2, 3, 4, drugi 5, 6, 7, 8, i tako redom.\npub fn build(rows: usize) -> Vec<Row> {\n    let row = |r| Row([4 * r + 1, 4 * r + 2, 4 * r + 3, 4 * r + 4]);\n    (0..rows as u128).map(row).collect()\n}\n\n/// Zbir samo prve kolone.\npub fn sum(table: &[Row]) -> u128 {\n    let mut total = 0;\n    for row in table {\n        // Od 64 bajta koji stignu koristi se 16.\n        total += row.0[0];\n    }\n    total\n}\n\npub fn run(rows: usize) -> u128 {\n    let table = build(rows);\n    sum(&table)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "redovi": [
   {
    "n": 100,
    "by_rows": 254.8,
    "by_columns": 250.3,
    "first_column": 62.7,
    "column_totals": 188.6,
    "wide_rows": 262.1,
    "wide_columns": 325.4
   },
   {
    "n": 1000,
    "by_rows": 2533.4,
    "by_columns": 3395.9,
    "first_column": 843,
    "column_totals": 2312.2,
    "wide_rows": null,
    "wide_columns": null
   },
   {
    "n": 10000,
    "by_rows": 32286.1,
    "by_columns": 75089.6,
    "first_column": 18835,
    "column_totals": 31908.2,
    "wide_rows": 32214.2,
    "wide_columns": 45290.9
   },
   {
    "n": 100000,
    "by_rows": 324603,
    "by_columns": 757214.6,
    "first_column": 194090.3,
    "column_totals": 319895.5,
    "wide_rows": null,
    "wide_columns": null
   },
   {
    "n": 1000000,
    "by_rows": 5235865.2,
    "by_columns": 18353874,
    "first_column": 4577966.8,
    "column_totals": 5167232.2,
    "wide_rows": 5231116.2,
    "wide_columns": 20849180
   }
  ]
 },
 "concepts": []
};
