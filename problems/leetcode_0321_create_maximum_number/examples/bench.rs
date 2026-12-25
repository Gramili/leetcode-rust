//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0321_create_maximum_number --example bench`
//!
//! n je dužina svakog od dva niza (zadatak dozvoljava do 500). Rasporedi:
//! `random` su nasumične cifre i k = n; `same` je jedna ista cifra svuda i
//! k = n; `full` su nasumične cifre i k = 2n, pa se uzimaju sve.

use leetcode_0321_create_maximum_number::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 5, 10, 50, 100, 500];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije cifre.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (2_000 / n).clamp(1, 500);
    let k = if layout == "full" { 2 * n } else { n } as i32;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<(Vec<i32>, Vec<i32>)> = (0..batch)
                    .map(|_| {
                        let same = below(10) as i32;
                        let mut digits = || -> Vec<i32> {
                            (0..n)
                                .map(|_| match layout {
                                    "same" => same,
                                    _ => below(10) as i32,
                                })
                                .collect()
                        };
                        (digits(), digits())
                    })
                    .collect();
                let start = Instant::now();
                for (a, b) in inputs {
                    black_box(solve(black_box(a), black_box(b), k));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "same", "full"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Za 10 + 10 cifara pokušaja ima već oko 38 miliona.
                if name == "every_choice" && n > 5 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<16} {ns:>13.1} ns");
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
