//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0189_rotate_array --example bench`
//!
//! Rasporedi po pomeraju: bilo koji, mali (1 do 3) i oko polovine niza.

use leetcode_0189_rotate_array::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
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

fn shift(layout: &str, n: usize, random: &mut Random) -> i32 {
    let n = n as u64;
    let k = match layout {
        "small" => 1 + random.below(3),
        // do jedne dvadesetine levo ili desno od sredine
        "half" => n / 2 - n / 20 + random.below(n / 10 + 1),
        _ => 1 + random.below(n - 1),
    };
    k as i32
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji
/// pomeraj. Pravljenje ulaza i oslobađanje memorije se ne mere;
/// zauzimanje pomoćnog niza da.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (30_000 / n).clamp(4, 300);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let mut batch: Vec<(Vec<i32>, i32)> = (0..size)
                    .map(|_| ((0..n as i32).collect(), shift(layout, n, &mut random)))
                    .collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (nums, k) in &mut batch {
                        solve(black_box(nums), black_box(*k));
                    }
                    black_box(&batch);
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
    for layout in ["any", "small", "half"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<16} {ns:>12.1} ns");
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
