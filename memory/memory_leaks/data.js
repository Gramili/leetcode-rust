// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_hand": "use std::mem::ManuallyDrop;\n\npub fn run(text: &str) -> String {\n    let a = ManuallyDrop::new(String::from(text));\n    let b = ManuallyDrop::new(String::from(\"Iva\"));\n    // Vrednost se koristi kao da omotača nema.\n    let n = a.len() + b.len();\n    // Obična promenljiva opet pušta ono što poseduje.\n    let back = ManuallyDrop::into_inner(a);\n    format!(\"{back} {n}\")\n}\n",
  "forgotten": "use std::mem;\n\npub fn run(text: &str) -> usize {\n    let a = String::from(text);\n    let b = String::from(text);\n    let n = a.len() + b.len();\n    // Oba poziva preuzmu vrednost, i oba imena prestaju da važe.\n    drop(a);\n    mem::forget(b);\n    n\n}\n",
  "guard": "use std::cell::Cell;\nuse std::mem;\n\n/// Jedno zauzeto mesto; kad nestane, mesto se vraća.\nstruct Seat<'a> {\n    taken: &'a Cell<u32>,\n}\n\nimpl<'a> Seat<'a> {\n    fn new(taken: &'a Cell<u32>) -> Self {\n        taken.set(taken.get() + 1);\n        Seat { taken }\n    }\n}\n\nimpl Drop for Seat<'_> {\n    fn drop(&mut self) {\n        self.taken.set(self.taken.get() - 1);\n    }\n}\n\npub fn run(text: &str) -> String {\n    let taken = Cell::new(0);\n    let first = Seat::new(&taken);\n    let second = Seat::new(&taken);\n    drop(first);\n    // Nema ničeg na heap-u, a ipak nešto ostaje zauzeto.\n    mem::forget(second);\n    format!(\"{text} {}\", taken.get())\n}\n",
  "leaked": "use std::thread;\n\n/// Tekst koji treba do kraja programa.\nfn load(text: &str) -> &'static str {\n    let boxed: Box<str> = Box::from(text);\n    // Vlasnik se troši, a ostaje pogled bez roka.\n    Box::leak(boxed)\n}\n\npub fn run(text: &str) -> usize {\n    let name = load(text);\n    // Nit traži 'static: ne zna se koliko će da živi.\n    let other = thread::spawn(move || name.len());\n    name.len() + other.join().unwrap()\n}\n",
  "forget_borrowed": "use std::mem;\n\npub fn run(text: &str) -> usize {\n    let s = String::from(text);\n    let look = s.as_str();\n    // Slova niko neće osloboditi, pa zašto look ne bi važio?\n    mem::forget(s);\n    look.len()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let word = String::from(\"mapa\");\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&word);\n\n    println!(\"{word} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
