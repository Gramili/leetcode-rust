//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0213_house_robber_2 --example bench`
//!
//! Sve za najviše 100 kuća, koliko zadatak dozvoljava. Vrednosti su slučajne,
//! od 0 do 1000, ili se smenjuju velika i mala. Rešenje koje isprobava sve
//! izbore se meri do 20 kuća: za 100 ne bi nikad završilo.

use leetcode_0213_house_robber_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [5, 10, 20, 30, 50, 100];
const LONGEST_FOR_EVERY_SUBSET: usize = 20;
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 11) % limit) as i32
    }
}

fn houses(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    (0..n)
        .map(|i| match layout {
            "random" => random.below(1001),
            _ if i % 2 == 0 => 800 + random.below(201),
            _ => random.below(201),
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// Pravljenje ulaza i oslobađanje memorije se ne mere.
fn measure(solve: Solver, slow: bool, layout: &str, n: usize) -> f64 {
    let size = if slow && n > 10 { 2 } else { 300 };
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let batch: Vec<_> = (0..size).map(|_| houses(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
                    }
                    start.elapsed()
                });
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "zigzag"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let slow = name == "every_subset";
                if slow && n > LONGEST_FOR_EVERY_SUBSET {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, slow, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<12} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
