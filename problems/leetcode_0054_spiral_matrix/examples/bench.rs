//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0054_spiral_matrix --example bench`
//!
//! Raspored: kvadratna tabela n x n, široka n/2 x 2n i visoka 2n x n/2, pa
//! je broj polja uvek oko n². Vreme ne zavisi od vrednosti. Zadatak dozvoljava do 10 x 10.

use leetcode_0054_spiral_matrix::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [&str; 3] = ["square", "wide", "tall"];
const SIZES: [usize; 6] = [2, 5, 10, 30, 100, 300];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Pravljenje tabela i oslobađanje
/// rezultata se ne mere. Oslobađanje ulaza se meri, jer ga funkcija prima u
/// vlasništvo; isto je za sva rešenja osim prvog, koje tabelu sam troši.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let (rows, cols) = match layout {
        "wide" => (n / 2, n * 2),
        "tall" => (n * 2, n / 2),
        _ => (n, n),
    };
    let matrix: Vec<Vec<i32>> = (0..rows)
        .map(|r| (0..cols).map(|c| (r * cols + c) as i32).collect())
        .collect();
    let size = 64.min(1 + 100_000 / (n * n));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = vec![matrix.clone(); size];
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for matrix in batch {
                    results.push(solve(black_box(matrix)));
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
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>5}  {name:<17} {ns:>13.1} ns");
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
