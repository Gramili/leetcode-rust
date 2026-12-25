// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cutting": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Traži se prvo slovo, a piše se prvi bajt.\n    let first = &s[..1];\n    format!(\"{first}.\")\n}\n",
  "letters": "/// Tekst napisan unazad, znak po znak.\npub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let n = s.chars().count();\n    let mut letters: Vec<char> = Vec::with_capacity(n);\n    // Svaki znak se raspakuje na četiri bajta.\n    letters.extend(s.chars());\n    letters.reverse();\n    // Nazad u UTF-8: opet po bajt, dva ili tri.\n    letters.iter().collect()\n}\n",
  "one_letter": "pub fn run(text: &str) -> String {\n    let c = text.chars().next().unwrap_or('?');\n    // Redni broj znaka u Unicode tabeli.\n    let code = c as u32;\n    let mut place = [0u8; 4];\n    // Isti znak, ovog puta onako kako stoji u tekstu.\n    let used = c.encode_utf8(&mut place).len();\n    format!(\"{code} {used}\")\n}\n",
  "prefix": "/// Prva dva znaka, ma koliko bajtova zauzimali.\npub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let mut end = 0;\n    for c in s.chars().take(2) {\n        // Koliko bajtova ovaj znak zauzima u tekstu.\n        end += c.len_utf8();\n    }\n    // Zbir celih znakova je uvek granica znaka.\n    let head = &s[..end];\n    String::from(head)\n}\n",
  "by_number": "pub fn run(text: &str) -> String {\n    let s = String::from(text);\n    // Prvi bajt ili prvo slovo? Ne piše.\n    let first = s[0];\n    format!(\"{first}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"čaša\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
