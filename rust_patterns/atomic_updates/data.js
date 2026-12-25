// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "check_then_sub": "use std::sync::atomic::{AtomicU32, Ordering::Relaxed};\n\n/// Uzme `n` slobodnih mesta, ako ih ima toliko.\npub fn take(free: &AtomicU32, n: u32) -> bool {\n    if free.load(Relaxed) < n {\n        return false;\n    }\n    // Oduzimanje je jedan potez, ali uslov je proveren pre njega.\n    free.fetch_sub(n, Relaxed);\n    true\n}\n",
  "load_store": "use std::sync::atomic::{AtomicU32, Ordering::Relaxed};\n\n/// Uzme `n` slobodnih mesta, ako ih ima toliko.\npub fn take(free: &AtomicU32, n: u32) -> bool {\n    let left = free.load(Relaxed);\n    if left < n {\n        return false;\n    }\n    // Između ova dva reda bilo koja nit može da promeni broj.\n    free.store(left - n, Relaxed);\n    true\n}\n",
  "locked": "use std::sync::Mutex;\n\n/// Broj i spisak moraju uvek da se slažu.\npub struct Trip {\n    pub free: u32,\n    pub groups: Vec<u32>,\n}\n\n/// Uzme `n` slobodnih mesta, ako ih ima toliko.\npub fn take(trip: &Mutex<Trip>, n: u32) -> bool {\n    let mut trip = trip.lock().unwrap();\n    if trip.free < n {\n        return false;\n    }\n    // Oba polja se menjaju pod istom bravom.\n    trip.free -= n;\n    trip.groups.push(n);\n    true\n}\n",
  "update": "use std::sync::atomic::{AtomicU32, Ordering::Relaxed};\n\n/// Uzme `n` slobodnih mesta, ako ih ima toliko.\npub fn take(free: &AtomicU32, n: u32) -> bool {\n    // Od viđenog broja pravi nov. None znači da mesta nema dovoljno.\n    let next = |left: u32| left.checked_sub(n);\n    // Upisuje samo ako broj i dalje važi, a inače računa ponovo.\n    free.fetch_update(Relaxed, Relaxed, next).is_ok()\n}\n"
 },
 "bench": {},
 "concepts": []
};
