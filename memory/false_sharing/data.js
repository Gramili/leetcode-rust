// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "apart": "use std::sync::atomic::{AtomicU64, Ordering};\nuse std::thread;\n\n/// Poravnat je svaki brojač posebno, pa ima celu liniju za sebe:\n/// 8 bajtova broja i 56 praznih.\n#[repr(align(64))]\n#[derive(Default)]\npub struct Own(pub AtomicU64);\n\n#[derive(Default)]\npub struct Counters {\n    pub first: Own,\n    pub second: Own,\n}\n\npub fn count(mine: &AtomicU64, rounds: u64) {\n    for _ in 0..rounds {\n        mine.fetch_add(1, Ordering::Relaxed);\n    }\n}\n\npub fn run(rounds: u64) -> u64 {\n    let c = Box::new(Counters::default());\n    thread::scope(|scope| {\n        scope.spawn(|| count(&c.second.0, rounds));\n        count(&c.first.0, rounds);\n    });\n    c.first.0.load(Ordering::Relaxed) + c.second.0.load(Ordering::Relaxed)\n}\n",
  "local": "use std::sync::atomic::{AtomicU64, Ordering};\nuse std::thread;\n\n/// Brojači su opet u istoj liniji, kao u prvom programu.\n#[repr(align(64))]\n#[derive(Default)]\npub struct Counters {\n    pub first: AtomicU64,\n    pub second: AtomicU64,\n}\n\npub fn count(mine: &AtomicU64, rounds: u64) {\n    // Broji se na sopstvenom stack-u, koji druga nit ne dira.\n    let mut own = 0;\n    for _ in 0..rounds {\n        own += 1;\n    }\n    // Zajednička linija se dira jednom, na kraju.\n    mine.fetch_add(own, Ordering::Relaxed);\n}\n\npub fn run(rounds: u64) -> u64 {\n    let c = Box::new(Counters::default());\n    thread::scope(|scope| {\n        scope.spawn(|| count(&c.second, rounds));\n        count(&c.first, rounds);\n    });\n    c.first.load(Ordering::Relaxed) + c.second.load(Ordering::Relaxed)\n}\n",
  "reader": "use std::sync::atomic::{AtomicU64, Ordering};\nuse std::thread;\n\n/// `limit` se posle pravljenja nikad ne menja, ali stoji\n/// odmah pored brojača koji se menja stalno.\n#[repr(align(64))]\npub struct Shared {\n    pub hits: AtomicU64,\n    pub limit: AtomicU64,\n}\n\npub fn count(hits: &AtomicU64, rounds: u64) {\n    for _ in 0..rounds {\n        hits.fetch_add(1, Ordering::Relaxed);\n    }\n}\n\n/// Zbir granica; ova nit u zajedničku liniju ništa ne upisuje.\npub fn read(limit: &AtomicU64, rounds: u64) -> u64 {\n    let mut seen = 0;\n    for _ in 0..rounds {\n        seen += limit.load(Ordering::Relaxed);\n    }\n    seen\n}\n\npub fn run(rounds: u64) -> u64 {\n    let (hits, limit) = (AtomicU64::new(0), AtomicU64::new(5));\n    let c = Box::new(Shared { hits, limit });\n    let seen = thread::scope(|scope| {\n        let other = scope.spawn(|| read(&c.limit, rounds));\n        count(&c.hits, rounds);\n        other.join().unwrap()\n    });\n    c.hits.load(Ordering::Relaxed) + seen\n}\n",
  "same_line": "use std::sync::atomic::{AtomicU64, Ordering};\nuse std::thread;\n\n/// Svakoj niti njen brojač. Cela struktura počinje na adresi\n/// deljivoj sa 64, pa oba sigurno staju u istu liniju.\n#[repr(align(64))]\n#[derive(Default)]\npub struct Counters {\n    pub first: AtomicU64,\n    pub second: AtomicU64,\n}\n\npub fn count(mine: &AtomicU64, rounds: u64) {\n    for _ in 0..rounds {\n        mine.fetch_add(1, Ordering::Relaxed);\n    }\n}\n\npub fn run(rounds: u64) -> u64 {\n    let c = Box::new(Counters::default());\n    thread::scope(|scope| {\n        scope.spawn(|| count(&c.second, rounds));\n        count(&c.first, rounds);\n    });\n    c.first.load(Ordering::Relaxed) + c.second.load(Ordering::Relaxed)\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let rounds = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(rounds);\n\n    println!(\"{rounds} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "niti": [
   {
    "n": 1000,
    "same_line": 36571.8,
    "apart": 7399.6,
    "local": 155.7,
    "reader": 8780.8,
    "alone": 7248.5,
    "one_counter": 39408.5,
    "siblings": 14515.6,
    "read_near": 1947.1,
    "read_far": 218.4
   },
   {
    "n": 10000,
    "same_line": 394674.3,
    "apart": 72386.6,
    "local": 142.6,
    "reader": 85066.6,
    "alone": 72008.7,
    "one_counter": 394115.6,
    "siblings": 145329,
    "read_near": 19296.6,
    "read_far": 1964.3
   },
   {
    "n": 100000,
    "same_line": 3205984.2,
    "apart": 720706.8,
    "local": 150.2,
    "reader": 867654.3,
    "alone": 724908,
    "one_counter": 3373368.1,
    "siblings": 1453015.4,
    "read_near": 193053.6,
    "read_far": 19582.6
   },
   {
    "n": 1000000,
    "same_line": 43549126,
    "apart": 7207177,
    "local": 150.8,
    "reader": 8073602.5,
    "alone": 7197940.8,
    "one_counter": 44534818,
    "siblings": 14510416,
    "read_near": 1950160.3,
    "read_far": 195630.5
   }
  ]
 },
 "concepts": []
};
