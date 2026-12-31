// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "get_mut": "use std::rc::Rc;\n\npub fn run(nums: &[i32]) -> String {\n    let mut a = Rc::new(nums.to_vec());\n    let b = Rc::clone(&a);\n    let refused = Rc::get_mut(&mut a).is_none();\n    drop(b);\n    // Isto pitanje, a brojač je sada 1.\n    if let Some(edit) = Rc::get_mut(&mut a) {\n        edit[0] += 1;\n    }\n    format!(\"{a:?} {refused}\")\n}\n",
  "one_level": "use std::rc::Rc;\n\npub fn run(nums: &[i32]) -> String {\n    let row: Rc<[i32]> = Rc::from(nums);\n    let mut a = Rc::new([row, Rc::from([7, 8])]);\n    let old = Rc::clone(&a);\n    // Kopira se tabela, dakle dva Rc-a, a ne i redovi.\n    let rows = Rc::make_mut(&mut a);\n    Rc::make_mut(&mut rows[0])[0] += 1;\n    let shared = Rc::ptr_eq(&a[1], &old[1]);\n    format!(\"{} {} {shared}\", a[0][0], old[0][0])\n}\n",
  "one_owner": "use std::rc::Rc;\n\npub fn run(nums: &[i32]) -> String {\n    let mut a = Rc::new(nums.to_vec());\n    let before = Rc::as_ptr(&a);\n    let edit: &mut Vec<i32> = Rc::make_mut(&mut a);\n    edit[0] += 1;\n    // Ista adresa: ništa nije kopirano.\n    let same = Rc::as_ptr(&a) == before;\n    format!(\"{a:?} {same}\")\n}\n",
  "only_weak": "use std::rc::Rc;\n\npub fn run(nums: &[i32]) -> String {\n    let mut a = Rc::new(nums.to_vec());\n    let w = Rc::downgrade(&a);\n    let before = a.as_ptr();\n    Rc::make_mut(&mut a)[0] += 1;\n    // Vec je preseljen, a brojevi iza njega nisu.\n    let same_items = a.as_ptr() == before;\n    let lost = w.upgrade().is_none();\n    format!(\"{same_items} {lost}\")\n}\n",
  "two_owners": "use std::rc::Rc;\n\npub fn run(nums: &[i32]) -> String {\n    let mut a = Rc::new(nums.to_vec());\n    let b = Rc::clone(&a);\n    // Vlasnika je dva, pa a prvo dobije svoju kopiju.\n    Rc::make_mut(&mut a)[0] += 1;\n    // Sada je a jedini vlasnik kopije.\n    Rc::make_mut(&mut a).reverse();\n    format!(\"{a:?} {b:?}\")\n}\n",
  "new_owner": "use std::rc::Rc;\n\npub fn run(nums: &[i32]) -> String {\n    let mut a = Rc::new(nums.to_vec());\n    let edit = Rc::make_mut(&mut a);\n    // Brojač je proveren red iznad, a ovde bi porastao.\n    let b = Rc::clone(&a);\n    edit[0] += 1;\n    format!(\"{a:?} {b:?}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let nums = [3, 1, 4];\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(&nums);\n\n    println!(\"{nums:?} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
