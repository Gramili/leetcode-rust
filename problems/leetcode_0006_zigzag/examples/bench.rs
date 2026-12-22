//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0006_zigzag --example bench`
//!
//! Dva rasporeda, gde je n dužina teksta:
//! - `four_rows`: uvek četiri reda;
//! - `half_rows`: n / 2 redova, pa tabela raste sa kvadratom dužine.

use leetcode_0006_zigzag::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// Slučajna slova, uvek ista za isto n.
fn text(n: usize) -> String {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (b'A' + (state % 26) as u8) as char
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a ni
/// oslobađanje rezultata.
fn measure(solve: Solver, s: &str, rows: i32) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let size = 64.min(1 + 20_000 / s.len());
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<String> = (0..size).map(|_| s.to_string()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for input in batch {
                    results.push(black_box(solve(black_box(input), black_box(rows))));
                }
                spent += start.elapsed();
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
    for layout in ["four_rows", "half_rows"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let s = text(n);
            let k = if layout == "four_rows" { 4 } else { n / 2 };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &s, k as i32);
                println!("{layout:<10} n={n:>6}  {name:<13} {ns:>12.1} ns");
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
