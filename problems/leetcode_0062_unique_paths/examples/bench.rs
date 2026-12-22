//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0062_unique_paths --example bench`
//!
//! Raspored: kvadratna tabela n x n i niska tabela 7 x n. Obe idu do najveće
//! veličine čiji odgovor još staje u granicu zadatka od 2 · 10^9. U jednom
//! merenju se n i m smenjuju (tabela pa ista položena na stranu).

use leetcode_0062_unique_paths::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Preko ovoliko puteva gruba sila traje predugo.
const BRUTE_LIMIT: f64 = 2e6;

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, m: i32, n: i32) -> f64 {
    // Koliko poziva staje u oko 3 ms.
    let mut calls = 2_u32;
    loop {
        let start = Instant::now();
        for _ in 0..calls / 2 {
            black_box(solve(black_box(m), black_box(n)));
            black_box(solve(black_box(n), black_box(m)));
        }
        if start.elapsed() > Duration::from_millis(3) {
            break;
        }
        calls *= 2;
    }
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for _ in 0..calls / 2 {
                black_box(solve(black_box(m), black_box(n)));
                black_box(solve(black_box(n), black_box(m)));
            }
            start.elapsed().as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let layouts: [(&str, &[i32]); 2] = [
        ("low", &[2, 4, 8, 12, 17, 30, 50, 100]),
        ("square", &[2, 4, 8, 12, 17]),
    ];
    let mut sections = Vec::new();
    for (layout, sizes) in layouts {
        let mut rows = Vec::new();
        for &n in sizes {
            let m = if layout == "low" { 7 } else { n };
            let paths: f64 = (1..m).fold(1.0, |p, k| p * f64::from(n - 1 + k) / f64::from(k));
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && paths > BRUTE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, m, n);
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>13.1} ns");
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
