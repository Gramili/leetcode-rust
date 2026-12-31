// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "fill_array": "use std::mem::MaybeUninit;\n\npub fn run(n: usize) -> usize {\n    let len = n.min(3);\n    // Tri mesta za tekst, i nijedan tekst.\n    let mut slots = [const { MaybeUninit::<String>::uninit() }; 3];\n    for (i, slot) in slots[..len].iter_mut().enumerate() {\n        slot.write(\"ab\".repeat(i + 1));\n    }\n    let mut total = 0;\n    for slot in &slots[..len] {\n        // SAFETY: prvih len mesta je upisano u petlji iznad.\n        total += unsafe { slot.assume_init_ref() }.len();\n    }\n    for slot in &mut slots[..len] {\n        // SAFETY: isto; posle ovoga ih više niko ne čita.\n        unsafe { slot.assume_init_drop() };\n    }\n    total\n}\n",
  "one_slot": "use std::mem::MaybeUninit;\n\npub fn run(n: i32) -> i32 {\n    let mut slot = MaybeUninit::<i32>::uninit();\n    let written = n > 5;\n    if written {\n        slot.write(n * 10);\n    }\n    let total = if written {\n        // SAFETY: written je true samo ako je upis iznad obavljen.\n        unsafe { slot.assume_init() }\n    } else {\n        0\n    };\n    total + 1\n}\n",
  "with_option": "pub fn run(n: usize) -> usize {\n    let len = n.min(3);\n    // Ovde je svako mesto upisano od početka: piše None.\n    let mut slots = [const { None::<String> }; 3];\n    for (i, slot) in slots[..len].iter_mut().enumerate() {\n        *slot = Some(\"ab\".repeat(i + 1));\n    }\n    // flatten preskače None, pa len više nije potreban.\n    slots.iter().flatten().map(|s| s.len()).sum()\n}\n",
  "written_twice": "use std::mem::MaybeUninit;\n\npub fn run(n: usize) -> usize {\n    let mut slot = MaybeUninit::<String>::uninit();\n    slot.write(\"a\".repeat(n));\n    // Ne zna da li tu već nešto stoji, pa staro ne oslobađa.\n    slot.write(\"b\".repeat(n));\n    // SAFETY: mesto je upisano, i to dvaput.\n    let text = unsafe { slot.assume_init() };\n    text.len()\n}\n",
  "maybe_unset": "pub fn run(n: i32) -> i32 {\n    // Mesto postoji od ovog reda, a vrednost još ne.\n    let total: i32;\n    if n > 5 {\n        total = n * 10;\n    }\n    total + 1\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
