//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0048_rotate_image --example bench`
//!
//! Ovde je n broj redova. Vreme ne zavisi od vrednosti u matrici, pa je
//! raspored samo jedan. Zadatak dozvoljava n do 20; veće matrice su tu da
//! se vidi uticaj keša.

use leetcode_0048_rotate_image::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [2, 5, 10, 20, 50, 100, 200, 500, 1_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Pravljenje matrica i oslobađanje
/// okrenutih se ne mere. Oslobađanje stare matrice u rešenju sa kopijom se
/// meri, jer je deo tog rešenja.
fn measure(solve: Solver, n: usize) -> f64 {
    let matrix: Vec<Vec<i32>> = (0..n)
        .map(|r| (0..n).map(|c| (r * n + c) as i32).collect())
        .collect();
    let size = 64.min(1 + 200_000 / (n * n));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let mut batch = vec![matrix.clone(); size];
                let start = Instant::now();
                for matrix in &mut batch {
                    solve(black_box(matrix));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(batch);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = in_fresh_process(&format!("{n}/{name}"), || measure(solve, n));
            println!("n={n:>5}  {name:<19} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"all\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
