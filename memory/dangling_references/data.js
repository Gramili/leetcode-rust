// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "buffer": "pub fn run(text: &str) -> String {\n    let mut buf = String::with_capacity(12);\n    let short = code_of(text, &mut buf);\n    format!(\"{short}!\")\n}\n\n// Oznaka vezuje rezultat za buf, a ne za text.\npub fn code_of<'a>(text: &str, buf: &'a mut String) -> &'a str {\n    buf.clear();\n    buf.push_str(text);\n    buf.make_ascii_uppercase();\n    &buf[..buf.len().min(3)]\n}\n",
  "literal": "pub fn run(text: &str) -> String {\n    let label = kind(text.len());\n    format!(\"{label}: {text}\")\n}\n\n// Oba teksta su deo programa, pa ne pripadaju nijednom okviru.\nfn kind(size: usize) -> &'static str {\n    if size > 4 { \"dugo\" } else { \"kratko\" }\n}\n",
  "owned": "pub fn run(text: &str) -> String {\n    let short = code_of(text);\n    format!(\"{short}!\")\n}\n\n// Izlazi vlasnik, a ne pogled.\nfn code_of(text: &str) -> String {\n    let mut s = text.to_uppercase();\n    s.truncate(3);\n    s\n}\n",
  "in_loop": "pub fn run(text: &str) -> String {\n    let mut all: Vec<&str> = Vec::new();\n    for word in text.split(' ') {\n        let s = word.to_uppercase();\n        all.push(&s);\n    } // s nestaje na kraju svakog prolaza\n    all.join(\"-\")\n}\n",
  "no_source": "pub fn run(text: &str) -> String {\n    let label = greeting();\n    format!(\"{label}, {text}\")\n}\n\n// Nema ulaza, pa nema ni teksta čiji bi ovo bio deo.\nfn greeting() -> &str {\n    let s = String::from(\"zdravo\");\n    &s\n}\n",
  "returned": "pub fn run(text: &str) -> String {\n    let short = code_of(text);\n    format!(\"{short}!\")\n}\n\n// Potpis kaže: rezultat je deo teksta koji je stigao.\nfn code_of(text: &str) -> &str {\n    let s = text.to_uppercase();\n    &s[..s.len().min(3)]\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala lepo\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
