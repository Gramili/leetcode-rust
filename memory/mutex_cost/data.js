// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "atomic": "use std::sync::atomic::{AtomicU64, Ordering};\n\npub fn run(n: u64) -> u64 {\n    // Samo broj, bez stanja sa strane.\n    let total = AtomicU64::new(0);\n    for _ in 0..n {\n        // Čitanje, sabiranje i upis u jednom koraku.\n        total.fetch_add(1, Ordering::Relaxed);\n    }\n    total.into_inner()\n}\n",
  "contended": "use std::sync::Mutex;\nuse std::thread;\n\npub fn add(total: &Mutex<u64>, n: u64) {\n    for _ in 0..n {\n        // Zauzeto: nit kratko proverava, a onda zaspi.\n        let mut sum = total.lock().unwrap();\n        *sum += 1;\n    } // brava se pušta, i po potrebi se budi druga nit\n}\n\npub fn run(n: u64) -> u64 {\n    let total = Mutex::new(0);\n    thread::scope(|scope| {\n        scope.spawn(|| add(&total, n));\n        add(&total, n);\n    });\n    total.into_inner().unwrap()\n}\n",
  "free": "use std::sync::Mutex;\n\npub fn run(n: u64) -> u64 {\n    // Uz broj ide i stanje brave: 0 je slobodna, 1 zaključana.\n    let total = Mutex::new(0);\n    for _ in 0..n {\n        // Prvi atomski korak: ako piše 0, upiši 1.\n        let mut sum = total.lock().unwrap();\n        *sum += 1;\n    } // drugi atomski korak: brava se pušta\n    // Vlasnik je jedini, pa brava ovde ne treba.\n    total.into_inner().unwrap()\n}\n",
  "per_item": "use std::sync::Mutex;\nuse std::thread;\n\npub fn add(one: &Mutex<u64>, n: u64) {\n    for _ in 0..n {\n        // Ovu bravu niko drugi ne traži, pa je uvek slobodna.\n        let mut sum = one.lock().unwrap();\n        *sum += 1;\n    } // brava se pušta, a nema koga da se budi\n}\n\npub fn run(n: u64) -> u64 {\n    // Svaki broj ima svoju bravu, i sa njom 16 bajtova umesto 8.\n    let each: Vec<Mutex<u64>> = (0..2).map(|_| Mutex::new(0)).collect();\n    thread::scope(|scope| {\n        scope.spawn(|| add(&each[1], n));\n        add(&each[0], n);\n    });\n    each.into_iter().map(|one| one.into_inner().unwrap()).sum()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 2;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "niti": [
   {
    "n": 1000,
    "free": 17852.4,
    "atomic": 7207.2,
    "contended": 112209,
    "per_item": 124242.9,
    "plain": 1914.6,
    "atomic_two": 43559.4,
    "far_items": 17987.2,
    "lock_four": 240438.1,
    "atomic_four": 95038.9,
    "sleeps": 0,
    "work": 2833173,
    "work_lock": 2825028.1,
    "work_atomic": 2825002
   },
   {
    "n": 10000,
    "free": 177807.2,
    "atomic": 72647.5,
    "contended": 1086550.3,
    "per_item": 1477153.4,
    "plain": 19223.3,
    "atomic_two": 409773.6,
    "far_items": 178753.2,
    "lock_four": 2349733.6,
    "atomic_four": 891002.2,
    "sleeps": 0,
    "work": 28295851,
    "work_lock": 28365618,
    "work_atomic": 28302904
   },
   {
    "n": 100000,
    "free": 1779210.8,
    "atomic": 729334.1,
    "contended": 11552646.5,
    "per_item": 15222241,
    "plain": 194482,
    "atomic_two": 3236442.9,
    "far_items": 1785701.3,
    "lock_four": 23743680,
    "atomic_four": 8935734.8,
    "sleeps": 1
   },
   {
    "n": 1000000,
    "free": 17794264,
    "atomic": 7279006.8,
    "contended": 114050021,
    "per_item": 145548077,
    "plain": 2064267.1,
    "atomic_two": 43625608,
    "far_items": 17844652,
    "lock_four": 246224081,
    "atomic_four": 97429243,
    "sleeps": 12
   }
  ]
 },
 "concepts": []
};
