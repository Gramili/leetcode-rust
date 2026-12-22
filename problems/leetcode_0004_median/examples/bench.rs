//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0004_median --example bench`
//!
//! Dva rasporeda ulaza, gde je n ukupan broj elemenata oba niza:
//! - `equal`: nizovi iste dužine, vrednosti izmešane;
//! - `one_short`: prvi niz ima samo jedan element.

use leetcode_0004_median::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000];
const ROUNDS: usize = 15;

fn sorted(n: usize, mut state: u64) -> Vec<i32> {
    let mut out: Vec<i32> = (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % 2_000_001) as i32 - 1_000_000
        })
        .collect();
    out.sort_unstable();
    out
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri;
/// oslobađanje ulaznih nizova je deo svakog rešenja.
fn measure(solve: Solver, a: &[i32], b: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let size = 64.min(1 + 20_000 / (a.len() + b.len()));
                let batch: Vec<_> = (0..size).map(|_| (a.to_vec(), b.to_vec())).collect();
                calls += size as u32;
                let start = Instant::now();
                for (x, y) in batch {
                    black_box(solve(black_box(x), black_box(y)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["equal", "one_short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let m = if layout == "equal" { n / 2 } else { 1 };
            let a = sorted(m, 0x2545_F491_4F6C_DD1D);
            let b = sorted(n - m, 0x9E37_79B9_7F4A_7C15);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &a, &b);
                println!("{layout:<10} n={n:>6}  {name:<13} {ns:>11.1} ns");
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
