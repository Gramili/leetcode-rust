// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "body_panics": "use std::panic;\nuse std::sync::atomic::{AtomicU32, Ordering};\nuse std::thread;\nuse std::time::Duration;\n\npub fn run(price: u32) -> u32 {\n    let paid = AtomicU32::new(0);\n    let result = panic::catch_unwind(|| {\n        thread::scope(|scope| {\n            scope.spawn(|| {\n                // Dovoljno dugo da panika u bloku bude pre upisa.\n                thread::sleep(Duration::from_millis(20));\n                paid.store(price, Ordering::Relaxed);\n            });\n            panic!(\"prekid u bloku\");\n        });\n    });\n    assert!(result.is_err());\n    paid.into_inner()\n}\n",
  "returned_view": "use std::thread;\n\npub fn run(price: u32) -> u32 {\n    let prices = [price, 3 * price, 2 * price];\n    let best: &u32 = thread::scope(|scope| {\n        let other = scope.spawn(|| prices.iter().max().unwrap());\n        other.join().unwrap()\n    });\n    // Niti više nema, a pogled koji je vratila i dalje važi.\n    *best\n}\n",
  "waits": "use std::sync::atomic::{AtomicU32, Ordering};\nuse std::thread;\n\npub fn run(price: u32) -> u32 {\n    let prices = [price, 2 * price, 3 * price];\n    let total = AtomicU32::new(0);\n    thread::scope(|scope| {\n        scope.spawn(|| total.fetch_add(prices[0], Ordering::Relaxed));\n        scope.spawn(|| total.fetch_add(prices[2], Ordering::Relaxed));\n        // Nijedna ručka nije sačuvana, i nigde ne piše join.\n    }); // ovde se čeka\n    total.into_inner()\n}\n",
  "inner_local": "use std::thread;\n\npub fn run(price: u32) -> u32 {\n    thread::scope(|scope| {\n        let prices = [price, 2 * price, 3 * price];\n        let other = scope.spawn(|| prices.iter().sum::<u32>());\n        other.join().unwrap()\n    })\n}\n",
  "spawn_view": "use std::thread;\n\npub fn run(price: u32) -> u32 {\n    let prices = [price, 2 * price, 3 * price];\n    let other = thread::spawn(|| prices.iter().sum::<u32>());\n    other.join().unwrap()\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let price = 20;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(price);\n\n    println!(\"{price} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
