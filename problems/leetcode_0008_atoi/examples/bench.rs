//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0008_atoi --example bench`
//!
//! Tri rasporeda, gde je n dužina teksta:
//! - `zeros`: vodeće nule, pa 2147483647 na kraju (broj staje u i32);
//! - `nines`: same devetke, pa broj daleko prelazi granicu;
//! - `spaces`: razmaci, pa -42 na kraju.

use leetcode_0008_atoi::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// njegovo oslobađanje jeste deo rešenja, isto kod svih.
fn measure(solve: Solver, s: &str) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let size = 256.min(1 + 200_000 / s.len());
            while spent < Duration::from_millis(4) && calls < 100_000 {
                let batch: Vec<String> = (0..size).map(|_| s.to_string()).collect();
                let start = Instant::now();
                for input in batch {
                    black_box(solve(black_box(input)));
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
    for layout in ["zeros", "nines", "spaces"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let s = match layout {
                "zeros" => format!("{:0>n$}", i32::MAX),
                "nines" => "9".repeat(n),
                _ => format!("{:>n$}", -42),
            };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &s);
                println!("{layout:<7} n={n:>6}  {name:<14} {ns:>12.1} ns");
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
