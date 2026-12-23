// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boxed": "use std::rc::Rc;\n\npub fn run(n: usize) -> usize {\n    let empty = Box::new(());\n    let full = Box::new(n);\n    // Rc negde mora da broji vlasnike, i kad čuva 0 bajtova.\n    let shared = Rc::new(());\n    size_of_val(&empty) + size_of_val(&full) + size_of_val(&shared)\n}\n",
  "counting": "pub fn run(n: usize) -> String {\n    let mut bytes = Vec::new();\n    let mut marks = Vec::new();\n    for i in 0..n {\n        bytes.push(i as u8);\n        // Nema šta da se upiše: samo dužina poraste.\n        marks.push(());\n    }\n    let no_limit = marks.capacity() == usize::MAX;\n    format!(\"{} {no_limit}\", marks.len())\n}\n",
  "set_by_hand": "use std::collections::HashMap;\n\npub fn run(n: usize) -> String {\n    let mut seen = HashMap::new();\n    // insert vraća staru vrednost: None znači da ključa nije bilo.\n    let first = seen.insert(n, ()).is_none();\n    let again = seen.insert(n, ()).is_none();\n    let pair = size_of::<(usize, ())>();\n    format!(\"{first} {again} {pair}\")\n}\n",
  "typed_id": "use std::marker::PhantomData;\n\npub struct User;\npub struct Order;\n\npub struct Id<T> {\n    pub raw: usize,\n    // Prevodiocu kaže da T nešto znači. Dok program radi, nema ga.\n    pub kind: PhantomData<T>,\n}\n\nimpl<T> Id<T> {\n    pub fn new(raw: usize) -> Self {\n        let kind = PhantomData;\n        Id { raw, kind }\n    }\n}\n\npub fn run(n: usize) -> String {\n    let user: Id<User> = Id::new(n);\n    let order: Id<Order> = Id::new(n);\n    let same = user.raw == order.raw;\n    format!(\"{same} {}\", size_of_val(&user) + size_of_val(&order))\n}\n",
  "values": "pub struct Marker;\n\npub fn run(n: usize) -> usize {\n    let unit = ();\n    let mark = Marker;\n    let none = [n; 0];\n    // Closure ne pamti ništa, pa ni on nema nijedan bajt.\n    let next = |x: usize| x + 1;\n    let all = (unit, mark, none, next, n);\n    size_of_val(&all)\n}\n",
  "unused_parameter": "pub struct User;\n\npub struct Id<T> {\n    pub raw: usize,\n}\n\npub fn run(n: usize) -> usize {\n    let user = Id::<User> { raw: n };\n    size_of_val(&user)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
