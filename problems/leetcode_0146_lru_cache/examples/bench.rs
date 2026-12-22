//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0146_lru_cache --example bench`
//!
//! n je kapacitet keša. Svaki krug pravi nov keš i izvrši 20.000 naredbi,
//! a upisuje se vreme po jednoj naredbi (uz pravljenje i brisanje keša).
//! - `mixed`: pola get, pola put, ključevi nasumice iz 0..2n, pa otprilike
//!   pola poziva pogodi;
//! - `scan`: get pa put redom po n + 1 ključeva u krug. To je najgori
//!   slučaj za LRU: svaki get promaši, a svaki put izbacuje.

use leetcode_0146_lru_cache::{Op, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [1, 3, 10, 30, 100, 300, 1_000, 3_000];
const OPS: usize = 20_000;
const ROUNDS: usize = 15;

fn ops(layout: &str, n: usize) -> Vec<Op> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ n as u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    };
    match layout {
        "mixed" => (0..OPS)
            .map(|_| {
                let r = next();
                let key = (r % (2 * n as u64)) as i32;
                if r >> 40 & 1 == 0 {
                    Op::Get(key)
                } else {
                    Op::Put(key, (r >> 20) as i32 & 0xFFFF)
                }
            })
            .collect(),
        _ => (0..OPS / 2)
            .flat_map(|i| {
                let key = (i % (n + 1)) as i32;
                [Op::Get(key), Op::Put(key, i as i32)]
            })
            .collect(),
    }
}

/// Medijana po naredbi, u nanosekundama.
fn measure(run: Runner, capacity: i32, ops: &[Op]) -> f64 {
    // Sitni oslobođeni komadi se spoje pre merenja.
    drop(black_box(vec![0u8; 100_000]));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(8) {
                let start = Instant::now();
                black_box(run(black_box(capacity), black_box(ops)));
                spent += start.elapsed();
                calls += ops.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "scan"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = ops(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in SOLUTIONS {
                let id = format!("{layout}-{n}-{name}");
                let ns = in_fresh_process(&id, || measure(run, n as i32, &list));
                println!("{layout:<6}  n={n:>5}  {name:<13} {ns:>10.1} ns/naredbi");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
