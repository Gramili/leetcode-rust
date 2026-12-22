//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0013_roman_to_integer --example bench`
//!
//! Ovde je n broj slova. Jedan poziv je kratak, pa se meri prolaz kroz 4096
//! tekstova i deli sa njihovim brojem.
//! - `mixed`: nasumični brojevi čiji zapis ima n slova;
//! - `same`: stalno jedan isti broj, pa procesor nauči sva grananja.

use leetcode_0013_roman_to_integer::{SOLUTIONS, Solver, roman_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const COUNT: usize = 4096;
const ROUNDS: usize = 15;
const PASSES: usize = 5;

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// njegovo oslobađanje je deo svakog rešenja.
fn measure(solve: Solver, input: &[String]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut spent = Duration::ZERO;
            for _ in 0..PASSES {
                let batch = input.to_vec();
                let start = Instant::now();
                for s in batch {
                    black_box(solve(black_box(s)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / (PASSES * input.len()) as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let all: Vec<String> = (1..=3999).map(roman_from).collect();
    let mut sections = Vec::new();
    for layout in ["mixed", "same"] {
        let mut rows = Vec::new();
        for n in [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] {
            let pool: Vec<&String> = all.iter().filter(|s| s.len() == n).collect();
            let mut state = 0x2545_F491_4F6C_DD1D_u64;
            let input: Vec<String> = (0..COUNT)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    let i = if layout == "same" {
                        pool.len() / 2
                    } else {
                        state as usize % pool.len()
                    };
                    pool[i].clone()
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &input);
                println!("{layout:<6} n={n:>3}  {name:<15} {ns:>8.1} ns");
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
