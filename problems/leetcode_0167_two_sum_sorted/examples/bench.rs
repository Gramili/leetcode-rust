//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0167_two_sum_sorted --example bench`
//!
//! Svi brojevi su neparni iz [−999, 999], osim jednog parnog; target je
//! neparan, pa svaki par sadrži baš taj parni broj. Dva rasporeda:
//! - `random`: parni broj je na nasumičnom mestu;
//! - `middle`: parni broj je 0, u sredini, a dopuna mu je tik do njega,
//!   pa dva pokazivača moraju da pređu skoro ceo niz.

use leetcode_0167_two_sum_sorted::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000];
/// Preko ovoga gruba sila traje predugo; u JSON ide `null`.
const BRUTE_FORCE_MAX: usize = 3_000;
const ROUNDS: usize = 15;

fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<(Vec<i32>, i32)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 16) % limit
    };
    (0..count)
        .map(|_| {
            let mut numbers: Vec<i32> = (0..n - 1).map(|_| 2 * next(1000) as i32 - 999).collect();
            let (even, partner) = if layout == "middle" {
                (0, 1)
            } else {
                (
                    2 * next(1000) as i32 - 998,
                    numbers[next(n as u64 - 1) as usize],
                )
            };
            if layout == "middle" {
                // Dopuna 1 mora da postoji.
                numbers[0] = 1;
            }
            numbers.push(even);
            numbers.sort_unstable();
            (numbers, even + partner)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (30_000 / n).clamp(2, 500);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 20_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for (numbers, target) in batch {
                        black_box(solve(black_box(numbers), black_box(target)));
                    }
                    start.elapsed()
                });
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "middle"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_MAX {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<7}  n={n:>6}  {name:<14} {ns:>12.1} ns");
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
