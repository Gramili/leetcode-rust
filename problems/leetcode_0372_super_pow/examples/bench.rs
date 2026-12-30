//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0372_super_pow --example bench`
//!
//! `n` je broj cifara izložioca. Rasporedi: `random` (slučajne cifre),
//! `nines` (same devetke, najviše množenja) i `short_cycle` (slučajne
//! cifre, a osnova čiji se stepeni ponavljaju na najviše 10 koraka).

use leetcode_0372_super_pow::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 10] = [1, 2, 3, 5, 10, 30, 100, 300, 1_000, 2_000];
const ROUNDS: usize = 15;
/// Osnove sa krugom od 5 ili 10 ostataka.
const SHORT: [i32; 8] = [7, 49, 273, 343, 421, 491, 757, 994];

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit) as i32
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (i32, Vec<i32>) {
    let a = match layout {
        "short_cycle" => SHORT[random.below(8) as usize],
        _ => 2 + random.below(i32::MAX as u64 - 2),
    };
    let mut b: Vec<i32> = (0..n)
        .map(|_| {
            if layout == "nines" {
                9
            } else {
                random.below(10)
            }
        })
        .collect();
    b[0] = b[0].max(1); // bez vodeće nule
    (a, b)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima svoj ulaz, a
/// pravljenje i oslobađanje ulaza se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (30_000 / n).clamp(10, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let solve = black_box(solve);
                spent += without_free(|| {
                    let start = Instant::now();
                    for (a, b) in batch {
                        black_box(solve(a, b));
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
    for layout in ["random", "nines", "short_cycle"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<11} n={n:>5}  {name:<14} {ns:>10.1} ns");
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
