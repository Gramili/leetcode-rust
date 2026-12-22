//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0137_single_number_2 --example bench`
//!
//! Na osi je dužina niza, oblika 3k + 1. Vrednosti su iz celog opsega i32.
//! Dva rasporeda:
//! - `shuffled`: trojke i usamljen broj su izmešani;
//! - `adjacent`: članovi trojke stoje zajedno, a usamljen broj je na
//!   nasumičnom mestu između trojki. Uređivanje tada ima manje posla.

use leetcode_0137_single_number_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 7] = [4, 10, 100, 1_000, 3_001, 10_000, 30_001];
const ROUNDS: usize = 15;

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            // Različite vrednosti iz celog opsega i32: nasumičan pomak i
            // korak koji je neparan, pa se vrednosti ne ponavljaju.
            let (base, step) = (next(1 << 30) as u32, 2 * next(1 << 15) as u32 + 1);
            let mut values: Vec<i32> = (0..n / 3 + 1)
                .map(|k| (base.wrapping_add(step.wrapping_mul(k as u32 * 40_503))) as i32)
                .collect();
            for i in (1..values.len()).rev() {
                values.swap(i, next(i + 1));
            }
            let single = values.pop().expect("bar jedna vrednost");
            let mut nums: Vec<i32> = values.iter().flat_map(|&x| [x, x, x]).collect();
            if layout == "shuffled" {
                nums.push(single);
                for i in (1..nums.len()).rev() {
                    nums.swap(i, next(i + 1));
                }
            } else {
                nums.insert(3 * next(n / 3 + 1), single);
            }
            nums
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali dovoljno malo da sve stane u keš.
    let size = (30_000 / n).clamp(2, 300);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000.min(4_000_000 / n as u32) {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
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
    for layout in ["shuffled", "adjacent"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
