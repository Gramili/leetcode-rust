// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bytes": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let bytes = s.len();\n    // Znakovi se broje prolaskom kroz ceo tekst.\n    let chars = s.chars().count();\n    // Prvi bajt sam ne mora da bude ceo znak.\n    let whole = s.get(..1).is_some();\n    format!(\"{bytes} {chars} {whole}\")\n}\n",
  "slicing": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let end = s.find(' ').unwrap_or(s.len());\n    // Adresa prvog bajta i dužina. Slova ostaju gde jesu.\n    let word = &s[..end];\n    let rest = &s[end..];\n    format!(\"{} {}\", word.len(), rest.len())\n}\n",
  "cleared": "pub fn run(text: &str) -> usize {\n    let mut s = String::from(text);\n    let word = &s[..];\n    // Dužina teksta postaje 0, a isečak pamti staru.\n    s.clear();\n    word.len()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let phrase = String::from(\"šta ima\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&phrase);\n\n    println!(\"{phrase} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
