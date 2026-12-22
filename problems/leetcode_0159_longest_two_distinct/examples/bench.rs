//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0159_longest_two_distinct --example bench`
//!
//! Dva rasporeda ulaza, gde je n broj znakova:
//! - `random`: nasumična slova od 52 (mala i velika), pa su delovi sa
//!   najviše dva različita kratki;
//! - `rare`: samo a i b, a c u proseku na svakih 500 mesta, pa su
//!   delovi dugi stotinama znakova.

use leetcode_0159_longest_two_distinct::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn input(n: usize, layout: &str) -> String {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            if layout == "rare" {
                if state.is_multiple_of(500) {
                    'c'
                } else {
                    ['a', 'b'][(state >> 20) as usize & 1]
                }
            } else {
                let k = (state % 52) as u8;
                char::from(if k < 26 { b'a' + k } else { b'A' + k - 26 })
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri.
fn measure(solve: Solver, s: &str) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch: Vec<String> = (0..64.min(1 + 20_000 / s.len()))
                    .map(|_| s.to_string())
                    .collect();
                calls += batch.len() as u32;
                let start = Instant::now();
                for input in batch {
                    black_box(solve(black_box(input)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "rare"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let s = input(n, layout);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &s);
                println!("{layout:<7} n={n:>6}  {name:<13} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
