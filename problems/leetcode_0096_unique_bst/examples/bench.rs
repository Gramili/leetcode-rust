//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0096_unique_bst --example bench`
//!
//! Dva rasporeda:
//! - `mixed`: n je u svakom pozivu nasumično, od 4n / 5 do n, pa procesor
//!   ne može da nauči broj krugova napamet;
//! - `same`: uvek isto n.

use leetcode_0096_unique_bst::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 8] = [1, 2, 4, 7, 10, 13, 16, 19];
const ROUNDS: usize = 25;

/// Rekurzija za n = 19 ima preko 600 miliona poziva.
fn too_slow(name: &str, n: i32) -> bool {
    name == "recursive" && n > 13
}

fn inputs(layout: &str, n: i32) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    (0..1_000)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let low = (4 * n / 5).max(1);
            match layout {
                "mixed" => low + (state >> 20) as i32 % (n - low + 1).max(1),
                _ => n,
            }
        })
        .map(|x| x.clamp(1, n))
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele grupe poziva.
fn measure(solve: Solver, layout: &str, n: i32) -> f64 {
    let all = inputs(layout, n);
    // Za spora rešenja manja grupa, ali uvek ista mešavina vrednosti.
    let probe = Instant::now();
    black_box(solve(black_box(n)));
    let inputs = if probe.elapsed() > Duration::from_micros(50) {
        &all[..20]
    } else {
        &all[..]
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                for &n in inputs {
                    black_box(solve(black_box(n)));
                }
                spent += start.elapsed();
                calls += inputs.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if too_slow(name, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<10} {ns:>12.1} ns");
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
