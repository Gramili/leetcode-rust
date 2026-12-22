//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0011_container_with_most_water --example bench`
//!
//! Dva rasporeda ulaza, gde je n broj linija:
//! - `random`: nasumične visine, pa procesor ne može da pogodi koja strana
//!   je niža;
//! - `rising`: visine rastu, pa je sortiranje lako, a niža je uvek leva.

use leetcode_0011_container_with_most_water::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
const ROUNDS: usize = 15;
/// Iznad ovoga gruba sila predugo traje.
const BRUTE_FORCE_LIMIT: usize = 10_000;

fn heights(layout: &str, n: usize) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut out: Vec<i32> = (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % 10_001) as i32
        })
        .collect();
    if layout == "rising" {
        out.sort_unstable();
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri.
fn measure(solve: Solver, input: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                let batch: Vec<Vec<i32>> = (0..256.min(1 + 50_000 / input.len()))
                    .map(|_| input.to_vec())
                    .collect();
                calls += batch.len() as u32;
                let start = Instant::now();
                for owned in batch {
                    black_box(solve(black_box(owned)));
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
    for layout in ["random", "rising"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let input = heights(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &input);
                println!("{layout:<7} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
