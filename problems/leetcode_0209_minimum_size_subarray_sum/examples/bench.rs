//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0209_minimum_size_subarray_sum --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000), a brojevi su od 1 do
//! 10.000, najveći dozvoljeni. Tri cilja:
//! - `half`: pola očekivanog zbira, pa je prozor dugačak oko pola niza;
//! - `short`: dovoljno je desetak brojeva;
//! - `never`: cilj je veći od zbira celog niza.

use leetcode_0209_minimum_size_subarray_sum::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        1 + ((state >> 20) % 10_000) as i32
    };
    // Zbir je u proseku 5.000 · n; za `never` je cilj preko najvećeg mogućeg,
    // osim kod najdužeg niza, gde je dovoljno i najviše što zadatak dozvoljava.
    let target = match layout {
        "half" => 2_500 * n as i32,
        "short" => 50_000,
        _ => (10_000 * n as i64 + 1).min(1_000_000_000) as i32,
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| (0..n).map(|_| next()).collect())
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(target), nums));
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
    for layout in ["half", "short", "never"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Kvadratno: 100.000 brojeva bi bilo oko 4 milijarde koraka.
                if name == "brute_force" && n > 10_000 && layout != "short" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>7}  {name:<15} {ns:>13.1} ns");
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
