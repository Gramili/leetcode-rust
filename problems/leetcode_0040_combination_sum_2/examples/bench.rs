//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0040_combination_sum_2 --example bench`
//!
//! Na osi je broj brojeva u nizu. Traženi zbir je 30, a kod `dead_end` 29.
//! - `random`: nasumični brojevi od 1 do 50;
//! - `few_values`: nasumični brojevi od 5 do 9, dakle mnogo jednakih;
//! - `dead_end`: parni brojevi od 2 do 28, a zbir neparan: rešenja nema.

use leetcode_0040_combination_sum_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 14, 18, 30, 50, 100];
const ROUNDS: usize = 15;
const INPUTS: usize = 64;

/// Najduži niz za grubu silu; posle njega bi merenje trajalo predugo.
const BRUTE_FORCE_LIMIT: usize = 18;

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, n: usize) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit) as i32
    };
    let mut value = || match layout {
        "random" => 1 + next(50),
        "few_values" => 5 + next(5),
        _ => 2 + 2 * next(14),
    };
    (0..INPUTS)
        .map(|_| (0..n).map(|_| value()).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, inputs: &[Vec<i32>], target: i32) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.to_vec();
                let mut results = Vec::with_capacity(batch.len());
                let start = Instant::now();
                for candidates in batch {
                    results.push(solve(black_box(candidates), black_box(target)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "few_values", "dead_end"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs = inputs(layout, n);
            let target = if layout == "dead_end" { 29 } else { 30 };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs, target));
                println!("{layout:<10} n={n:>3}  {name:<15} {ns:>14.1} ns");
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
