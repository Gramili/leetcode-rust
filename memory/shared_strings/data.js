// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boxed_str": "pub fn run(text: &str) -> String {\n    let mut s = String::from(text);\n    s.push('!');\n    let spare = s.capacity() - s.len();\n    // Višak se vraća, a cap nestaje iz zapisa na stack-u.\n    let b = s.into_boxed_str();\n    format!(\"{b} {spare} {}\", size_of_val(&b))\n}\n",
  "converting": "use std::rc::Rc;\n\npub fn run(text: &str) -> String {\n    let s = String::from(text);\n    let before = s.as_ptr();\n    // Brojači moraju da stoje ispred slova, pa treba nov blok.\n    let r: Rc<str> = Rc::from(s);\n    let same_place = r.as_ptr() == before;\n    format!(\"{r} {same_place}\")\n}\n",
  "copies": "pub fn run(text: &str) -> String {\n    let word = String::from(text);\n    let list = [word.clone(), word.clone(), word];\n    let same_place = list[0].as_ptr() == list[1].as_ptr();\n    let letters: usize = list.iter().map(|w| w.len()).sum();\n    format!(\"{letters} {same_place}\")\n}\n",
  "copy_on_write": "use std::rc::Rc;\n\npub fn run(text: &str) -> String {\n    let mut a: Rc<str> = Rc::from(text);\n    let b = Rc::clone(&a);\n    // Vlasnika je dva, pa a prvo dobije svoju kopiju.\n    let letters = Rc::make_mut(&mut a);\n    letters.make_ascii_uppercase();\n    format!(\"{a} {b}\")\n}\n",
  "one_hop": "use std::rc::Rc;\n\npub fn run(text: &str) -> String {\n    let two = Rc::new(String::from(text));\n    let one: Rc<str> = Rc::from(text);\n    // Ista slova, a put do njih nije isti.\n    let equal = two.as_str() == &*one;\n    format!(\"{} {} {equal}\", size_of_val(&two), size_of_val(&one))\n}\n",
  "shared": "use std::rc::Rc;\n\npub fn run(text: &str) -> String {\n    let word: Rc<str> = Rc::from(text);\n    let list = [word.clone(), word.clone(), word];\n    let same_place = list[0].as_ptr() == list[1].as_ptr();\n    let owners = Rc::strong_count(&list[0]);\n    format!(\"{owners} {same_place}\")\n}\n",
  "push_shared": "use std::rc::Rc;\n\npub fn run(text: &str) -> String {\n    let mut a: Rc<str> = Rc::from(text);\n    let b = Rc::clone(&a);\n    a.push('!');\n    format!(\"{a} {b}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let phrase = String::from(\"mapa\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&phrase);\n\n    println!(\"{phrase} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
