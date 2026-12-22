//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0066_plus_one --example bench`
//!
//! Ovde je n broj cifara. Dva rasporeda ulaza:
//! - `random`: nasumične cifre, pa je devetka na kraju u jednom od deset;
//! - `nines`: same devetke, najgori slučaj, i zbir ima cifru više.
//!
//! Zadatak dozvoljava najviše 100 cifara; duži su tu da se vidi rast.

use leetcode_0066_plus_one::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 30, 100, 1_000, 10_000];
const ROUNDS: usize = 25;

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija druge cifre, da
/// procesor ne nauči napamet gde prenos staje. Pravljenje ulaza i
/// oslobađanje rezultata se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut digit = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % 10) as i32
    };
    let size = 2_000.min(1 + 400_000 / n);
    let inputs: Vec<Vec<i32>> = (0..size)
        .map(|_| match layout {
            "nines" => vec![9; n],
            _ => (0..n).map(|_| digit()).collect(),
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 40_000 {
                let batch = inputs.clone();
                let mut results = Vec::with_capacity(size);
                // Sat oko celog kruga: jedno čitanje košta oko 1,2 µs.
                let start = Instant::now();
                for digits in batch {
                    results.push(solve(black_box(digits)));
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
    for layout in ["random", "nines"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<6} n={n:>6}  {name:<14} {ns:>10.1} ns");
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
