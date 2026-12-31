// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "branches": "pub fn run(text: &str) -> String {\n    let mut s = String::from(text);\n    let view = s.as_str();\n    if view.len() > 4 {\n        // Na ovom putu pogled još treba, pa s samo čeka.\n        format!(\"{view}: {}\", view.len())\n    } else {\n        // Na ovom ga više niko ne pominje.\n        s.push('!');\n        s\n    }\n}\n",
  "dropped_first": "use std::cell::Cell;\n\nstruct Note<'a> {\n    on: &'a str,\n    seen: &'a Cell<usize>,\n}\n\nimpl Drop for Note<'_> {\n    fn drop(&mut self) {\n        self.seen.set(self.on.chars().count());\n    }\n}\n\npub fn run(text: &str) -> String {\n    let seen = Cell::new(0);\n    let mut s = String::from(text);\n    let note = Note {\n        on: &s,\n        seen: &seen,\n    };\n    // Poslednja upotreba je sada izričita.\n    drop(note);\n    s.push('!');\n    format!(\"{s} {}\", seen.get())\n}\n",
  "last_use": "pub fn run(text: &str) -> String {\n    let mut s = String::from(text);\n    let view = s.as_str();\n    let n = view.len();\n    // Blok traje, ali view se više nigde ne pominje.\n    s.push('!');\n    format!(\"{s} {n}\")\n}\n",
  "hidden_drop": "fn pack(s: String, n: usize) -> String {\n    format!(\"{s} {n}\")\n}\n\npub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let size: Box<dyn Fn() -> usize + '_> = Box::new(|| s.len());\n    let n = size();\n    // Nijedan Drop se ovde ne vidi, a ipak ne prolazi.\n    pack(s, n)\n} // ovde nestaje size\n",
  "with_drop": "use std::cell::Cell;\n\nstruct Note<'a> {\n    on: &'a str,\n    seen: &'a Cell<usize>,\n}\n\nimpl Drop for Note<'_> {\n    fn drop(&mut self) {\n        self.seen.set(self.on.chars().count());\n    }\n}\n\npub fn run(text: &str) -> String {\n    let seen = Cell::new(0);\n    let mut s = String::from(text);\n    let note = Note {\n        on: &s,\n        seen: &seen,\n    };\n    let n = note.on.len();\n    // note se u kodu više ne pominje.\n    s.push('!');\n    format!(\"{s} {n}\")\n} // a ovde radi njegov drop\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"hvala\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
