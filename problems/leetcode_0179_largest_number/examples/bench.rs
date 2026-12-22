//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0179_largest_number --example bench`
//!
//! Rasporedi: slučajni brojevi do 10^9, i brojevi sa istim početkom.

use leetcode_0179_largest_number::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 8] = [3, 5, 8, 10, 30, 100, 300, 1_000];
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

/// `count` različitih nizova od po `n` brojeva.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<i32>> {
    let mut random = Random(0x2545_F491_4F6C_DD1D ^ (seed * 0x9E37_79B9));
    let number = |random: &mut Random| {
        // od 1 do 9 cifara; kod istog početka sve su 3 osim poslednje
        let digits = 1 + random.below(9);
        (0..digits).fold(0, |value, at| {
            let same = layout == "prefix" && at + 1 < digits;
            value * 10 + if same { 3 } else { random.below(10) as i32 }
        })
    };
    (0..count)
        .map(|_| (0..n).map(|_| number(&mut random)).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere; zauzimanje tekstova i pomoćnih nizova da.
fn measure(name: &str, solve: Solver, layout: &str, n: usize) -> f64 {
    let size = match (name, n) {
        ("permutations", 8) => 1,
        ("permutations", 5) => 10,
        _ => (3_000 / n).clamp(4, 200),
    };
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for nums in batch {
                        black_box(solve(black_box(nums)));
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
    let mut groups = Vec::new();
    for layout in ["random", "prefix"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // 10! je 3,6 miliona redosleda po pozivu
                if name == "permutations" && n > 8 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, solve, layout, n);
                println!("{layout:<7} n={n:>5}  {name:<15} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
