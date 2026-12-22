//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0039_combination_sum --example bench`
//!
//! Na osi je traženi zbir. Dva rasporeda ulaza:
//! - `random`: do 8 različitih nasumičnih brojeva od 2 do 40;
//! - `dead_end`: svi umnošci broja 3 do 39, a zbir nije deljiv sa 3, pa
//!   rešenja nema.

use leetcode_0039_combination_sum::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [10, 14, 20, 26, 32, 40];
const ROUNDS: usize = 15;
const INPUTS: usize = 64;

/// Najveći zbir za grubu silu; posle njega bi merenje trajalo predugo.
const BRUTE_FORCE_LIMIT: i32 = 26;

/// Zadatak garantuje manje od 150 kombinacija.
fn count(candidates: &[i32], target: i32) -> usize {
    let mut ways = vec![0; target as usize + 1];
    ways[0] = 1;
    for &x in candidates {
        for s in x as usize..ways.len() {
            ways[s] += ways[s - x as usize];
        }
    }
    ways[target as usize]
}

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, target: i32) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    let mut made = Vec::new();
    while made.len() < INPUTS {
        let (mut pool, len): (Vec<i32>, _) = if layout == "random" {
            ((2..=40).collect(), 8)
        } else {
            // Isti brojevi, ali uvek drugim redom.
            ((1..=13).map(|x| 3 * x).collect(), 13)
        };
        let candidates: Vec<i32> = (0..len)
            .map(|_| pool.swap_remove(next(pool.len())))
            .collect();
        if count(&candidates, target) < 150 {
            made.push(candidates);
        }
    }
    made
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
    for layout in ["random", "dead_end"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs, n));
                println!("{layout:<8} n={n:>3}  {name:<14} {ns:>14.1} ns");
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
