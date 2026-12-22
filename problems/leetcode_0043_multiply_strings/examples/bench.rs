//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0043_multiply_strings --example bench`
//!
//! Ovde je n broj cifara. Dva rasporeda ulaza:
//! - `equal`: oba broja imaju n cifara;
//! - `short`: prvi ima n cifara, a drugi deset.
//!
//! Zadatak dozvoljava najviše 200 cifara. Duži brojevi su tu da se vidi
//! od koje dužine se Karacubin algoritam isplati.

use leetcode_0043_multiply_strings::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 10] = [10, 20, 50, 100, 200, 500, 1_000, 2_000, 5_000, 10_000];
const ROUNDS: usize = 15;

fn number(state: &mut u64, length: usize) -> String {
    (0..length)
        .map(|_| {
            *state ^= *state << 13;
            *state ^= *state >> 7;
            *state ^= *state << 17;
            char::from(b'1' + ((*state >> 33) % 9) as u8)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge brojeve.
/// Pravljenje ulaza i oslobađanje rezultata se ne mere.
fn measure(solve: Solver, n: usize, second: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let size = 64.min(1 + 40_000 / n);
    let inputs: Vec<(String, String)> = (0..size)
        .map(|_| (number(&mut state, n), number(&mut state, second)))
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.clone();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (a, b) in batch {
                    results.push(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["equal", "short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let second = if layout == "equal" { n } else { 10 };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Cifru po cifru bi se za duže brojeve merilo minutima.
                if n * second > 4_000_000 && ["row_by_row", "positions"].contains(&name) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, n, second));
                println!("{layout:<6} n={n:>6}  {name:<11} {ns:>13.1} ns");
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
