//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0259_three_sum_smaller --example bench`
//!
//! Dva rasporeda ulaza:
//! - `random`: vrednosti iz celog dozvoljenog opsega, od -100 do 100, cilj je
//!   -100. Sa ciljem oko nule odgovor za 3.500 brojeva ne bi stao u i32;
//! - `distinct`: sve vrednosti su različite, pa grupisanje nema šta da
//!   spoji. Zbog opsega takav niz ima najviše 201 broj.

use leetcode_0259_three_sum_smaller::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const ROUNDS: usize = 15;
const TARGET: i32 = -100;
/// Iznad ovoga gruba sila predugo traje; u JSON ide `null`.
const BRUTE_FORCE_LIMIT: usize = 1_000;

/// `count` različitih ulaza, da procesor grananja ne nauči napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut below = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            if layout == "random" {
                return (0..n).map(|_| below(201) as i32 - 100).collect();
            }
            // Prvih n članova slučajno izmešanog opsega.
            let mut pool: Vec<i32> = (-100..=100).collect();
            for i in 0..n {
                let j = i + below(pool.len() - i);
                pool.swap(i, j);
            }
            pool[..n].to_vec()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (3_000 / n).clamp(1, 300);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input), black_box(TARGET)));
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
    let layouts: [(&str, &[usize]); 2] = [
        ("random", &[3, 10, 30, 100, 300, 1_000, 3_500]),
        ("distinct", &[3, 10, 30, 100, 201]),
    ];
    let mut sections = Vec::new();
    for (layout, sizes) in layouts {
        let mut rows = Vec::new();
        for &n in sizes {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
