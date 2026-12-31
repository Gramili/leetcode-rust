// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_round": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = Vec::new();\n    let mut trips = 0;\n    for len in [n, 1, n, 1] {\n        let before = v.capacity();\n        v.clear();\n        v.extend(1..=len);\n        let full = v.capacity();\n        v.shrink_to_fit();\n        // Svaka promena kapaciteta je jedan zahtev alokatoru.\n        trips += usize::from(full != before);\n        trips += usize::from(v.capacity() != full);\n    }\n    trips\n}\n",
  "exact": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = (1..=n).collect();\n    v.truncate(n / 2);\n    // Višak se vraća, do poslednjeg mesta.\n    v.shrink_to_fit();\n    // Pun niz: već prvi sledeći broj traži veći blok.\n    v.push(90);\n    v.capacity()\n}\n",
  "spare": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = (1..=n).collect();\n    v.truncate(n / 2);\n    // Donja granica: brojevi koji su ostali, i još dva mesta.\n    v.shrink_to(n / 2 + 2);\n    v.push(90);\n    v.push(91);\n    v.capacity()\n}\n",
  "truncated": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<String> = (1..=n).map(|i| format!(\"r{i}\")).collect();\n    // Izbačeni tekstovi vraćaju svoja slova.\n    v.truncate(n / 2);\n    // Koliko bajtova niz i dalje drži za same elemente?\n    v.capacity() * size_of::<String>()\n}\n",
  "view_while_shrinking": "pub fn run(n: usize) -> usize {\n    let mut v: Vec<usize> = (1..=n).collect();\n    v.truncate(n / 2);\n    let first = &v[0];\n    // Broj se ne menja, ali njegov blok sme da se preseli.\n    v.shrink_to_fit();\n    *first\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 6;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
