//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0118_pascals_triangle --example bench`
//!
//! Ulaz je samo jedan broj, od 1 do 30, pa je i raspored samo jedan. Sat se
//! čita oko celog kruga, a odgovori se oslobađaju tek posle toga: njihovo
//! oslobađanje je isto za sva rešenja i samo bi sakrilo razliku.

use leetcode_0118_pascals_triangle::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 8] = [1, 2, 5, 10, 15, 20, 25, 30];
const ROUNDS: usize = 15;
/// Gruba sila za n redova pravi oko 2ⁿ⁺¹ poziva.
const BRUTE_LIMIT: i32 = 20;

/// `calls` poziva zaredom; vraća samo vreme rešavanja.
fn batch(solve: Solver, rows: i32, calls: usize) -> Duration {
    let mut kept = Vec::with_capacity(calls);
    let start = Instant::now();
    for _ in 0..calls {
        kept.push(solve(black_box(rows)));
    }
    let spent = start.elapsed();
    drop(black_box(kept));
    spent
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, rows: i32) -> f64 {
    // Odgovori jednog kruga treba da stanu u keš, a da sat ipak bude redak.
    let calls = (20_000 / (rows * rows + 20 * rows)).clamp(16, 400) as usize;
    batch(solve, rows, calls);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut done) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                spent += batch(solve, rows, calls);
                done += calls;
            }
            spent.as_nanos() as f64 / done as f64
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
            if name == "brute_force" && n > BRUTE_LIMIT {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(solve, n);
            println!("n={n:>3}  {name:<14} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!("{{\n  \"rows\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
