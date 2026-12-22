//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0010_regular_expression --example bench`
//!
//! Dva rasporeda ulaza, gde tekst i obrazac imaju oko n znakova:
//! - `stars`: aaa…a i a*a*…a*b, pa poklapanja nema i sve se isprobava;
//! - `plain`: obrazac bez zvezdica, sa tačkom na svakom petom mestu.

use leetcode_0010_regular_expression::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [5, 10, 15, 20, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;
/// Iznad ovoga rekurzija sa mnogo zvezdica predugo traje.
const RECURSIVE_LIMIT: usize = 20;

fn input(layout: &str, n: usize) -> (String, String) {
    if layout == "stars" {
        return ("a".repeat(n), format!("{}b", "a*".repeat((n - 1) / 2)));
    }
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let s: String = (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            char::from(b'a' + (state % 26) as u8)
        })
        .collect();
    let p = s
        .char_indices()
        .map(|(i, c)| if i % 5 == 4 { '.' } else { c })
        .collect();
    (s, p)
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere. Kratki pozivi se mere u grupi, jer bi inače samo
/// čitanje sata trajalo duže od njih.
fn measure(solve: Solver, s: &str, p: &str) -> f64 {
    let copy = || (s.to_string(), p.to_string());
    let start = Instant::now();
    let (a, b) = copy();
    black_box(solve(black_box(a), black_box(b)));
    let size = if start.elapsed() > Duration::from_micros(200) {
        1
    } else {
        256
    };

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| copy()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (a, b) in batch {
                    results.push(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                black_box(results);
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
    for layout in ["stars", "plain"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let (s, p) = input(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "recursive" && layout == "stars" && n > RECURSIVE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &s, &p);
                println!("{layout:<6} n={n:>5}  {name:<10} {ns:>14.1} ns");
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
