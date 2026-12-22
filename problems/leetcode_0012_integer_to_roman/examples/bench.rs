//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0012_integer_to_roman --example bench`
//!
//! Ovde je n najmanji broj u grupi: 1 znači brojeve 1–9, 10 znači 10–99,
//! 100 znači 100–999, a 1000 znači 1000–3999. Jedan poziv je kratak, pa se
//! meri prolaz kroz 4096 brojeva i deli sa njihovim brojem.
//! - `random`: nasumični brojevi iz grupe;
//! - `longest`: samo cifre 3 i 8, koje imaju najduži zapis na svom mestu.

use leetcode_0012_integer_to_roman::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const COUNT: usize = 4096;
const ROUNDS: usize = 15;
const PASSES: usize = 5;

fn numbers(low: i32, layout: &str) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    };
    let high = (low * 10 - 1).min(3999);
    (0..COUNT)
        .map(|_| {
            if layout == "random" {
                return low + (next() % (high - low + 1) as u64) as i32;
            }
            let (mut value, mut place) = (0, low);
            while place > 0 {
                let long = if place == 1000 || next() % 2 == 0 {
                    3
                } else {
                    8
                };
                value += long * place;
                place /= 10;
            }
            value
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solver, input: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut spent = Duration::ZERO;
            for _ in 0..PASSES {
                let mut results = Vec::with_capacity(input.len());
                let start = Instant::now();
                for &num in input {
                    results.push(solve(black_box(num)));
                }
                spent += start.elapsed();
                black_box(results);
            }
            spent.as_nanos() as f64 / (PASSES * input.len()) as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "longest"] {
        let mut rows = Vec::new();
        for n in [1, 10, 100, 1000] {
            let input = numbers(n, layout);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &input);
                println!("{layout:<8} n={n:>5}  {name:<12} {ns:>8.1} ns");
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
