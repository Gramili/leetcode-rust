//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0060_permutation_sequence --example bench`
//!
//! Na osi je n. Raspored: k nasumično, ili najveće moguće. Zadatak dozvoljava
//! n do 9. Svaki poziv u krugu dobija drugačije k, da procesor ne nauči grananja napamet.

use leetcode_0060_permutation_sequence::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [&str; 2] = ["random", "last"];
const SIZES: [i32; 9] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solver, layout: &str, n: i32) -> f64 {
    let count: i32 = (1..=n).product();
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let places: Vec<i32> = (0..256)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            match layout {
                "last" => count,
                _ => 1 + (state % count as u64) as i32,
            }
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 50_000 {
                let mut results = Vec::with_capacity(places.len());
                let start = Instant::now();
                for &k in &places {
                    results.push(solve(black_box(n), black_box(k)));
                }
                spent += start.elapsed();
                calls += places.len() as u32;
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
