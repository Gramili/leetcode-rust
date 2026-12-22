//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0002_add_two_numbers --example bench`
//!
//! Tri rasporeda ulaza, gde je n broj cifara duže liste:
//! - `equal`: obe liste imaju n cifara;
//! - `second_short`: druga lista ima jednu cifru, bez prenosa;
//! - `first_short`: prva lista ima jednu cifru, bez prenosa.

use leetcode_0002_add_two_numbers::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::list_from;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

fn digits(n: usize, mut state: u64) -> Vec<i32> {
    let mut out: Vec<i32> = (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % 10) as i32
        })
        .collect();
    out[0] = 1; // da kod jednocifrenog sabirka ne bi bilo prenosa
    out[n - 1] = 1; // bez vodećih nula
    out
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje ulaznih čvorova je deo rešenja.
fn measure(solve: Solver, a: &[i32], b: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let size = 64.min(1 + 20_000 / a.len().max(b.len()));
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| (list_from(a), list_from(b))).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (x, y) in batch {
                    results.push(black_box(solve(black_box(x), black_box(y))));
                }
                spent += start.elapsed();
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["equal", "second_short", "first_short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let a = digits(
                if layout == "first_short" { 1 } else { n },
                0x2545_F491_4F6C_DD1D,
            );
            let b = digits(
                if layout == "second_short" { 1 } else { n },
                0x9E37_79B9_7F4A_7C15,
            );
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &a, &b));
                println!("{layout:<13} n={n:>6}  {name:<14} {ns:>12.1} ns");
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
