//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0215_kth_largest_element_in_an_array --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Ulazi:
//! - `random`: nasumične vrednosti iz celog opsega, k je bilo koje;
//! - `small_k`: iste vrednosti, a k je 10;
//! - `sorted`: rastući niz, k je bilo koje;
//! - `few`: samo pet različitih vrednosti, izmešano, k je bilo koje.

use leetcode_0215_kth_largest_element_in_an_array::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, i32) {
    let values = if layout == "few" { 5 } else { 20_001 };
    let mut nums: Vec<i32> = (0..n)
        .map(|_| random.below(values) as i32 - 10_000)
        .collect();
    if layout == "sorted" {
        nums.sort_unstable();
    }
    let k = match layout {
        "small_k" => 10,
        _ => 1 + random.below(n),
    };
    (nums, k as i32)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// Pravljenje ulaza i oslobađanje memorije se ne mere.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (100_000 / n).clamp(8, 1_000);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (nums, k) in batch {
                        black_box(solve(black_box(nums), black_box(k)));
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
    for layout in ["random", "small_k", "sorted", "few"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
