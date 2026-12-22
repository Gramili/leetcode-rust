//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0188_best_time_to_buy_and_sell_stock_4 --example bench`
//!
//! Sve za najviše 1.000 dana, koliko zadatak dozvoljava. Cene su slučajne
//! sa k = 2, 10 i 100, i slučajan hod (±30 dnevno) sa k = 100.

use leetcode_0188_best_time_to_buy_and_sell_stock_4::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 30, 100, 300, 1_000];
const LAYOUTS: [(&str, i32); 4] = [("k2", 2), ("k10", 10), ("k100", 100), ("walk", 100)];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) % limit
    }
}

fn prices(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    let mut price = 500;
    (0..n)
        .map(|_| {
            if layout != "walk" {
                return random.below(1_001) as i32;
            }
            price = (price + random.below(61) as i32 - 30).clamp(0, 1_000);
            price
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// Pravljenje ulaza i oslobađanje memorije se ne mere.
fn measure(solve: Solver, layout: &str, k: i32, n: usize) -> f64 {
    let size = (30_000 / n).clamp(4, 300);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let batch: Vec<_> = (0..size).map(|_| prices(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(k), black_box(input)));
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
    for (layout, k) in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, k, n);
                println!("{layout:<5} n={n:>5}  {name:<12} {ns:>10.1} ns");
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
