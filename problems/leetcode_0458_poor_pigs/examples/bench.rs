//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0458_poor_pigs --example bench`
//!
//! Ovde je n broj kofa; svaki poziv dobija slučajan broj od n / 2 do n.
//! Tri rasporeda po broju krugova R:
//! - `random`: slučajna trajanja od 1 do 100, kako zadatak dozvoljava;
//! - `one`: jedan krug, dakle dva ishoda i najviše životinja;
//! - `hundred`: sto krugova, najviše koliko može.
//!
//! `ilog` nije rešenje sa stranice: celobrojni logaritam iz biblioteke.

use leetcode_0458_poor_pigs::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 4] = [1, 10, 100, 1_000];
const CALLS: usize = 4_096;
const ROUNDS: usize = 25;

type Input = (i32, i32, i32);

fn ilog(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {
    let outcomes = minutes_to_test / minutes_to_die + 1;
    // broj cifara poslednje kofe; checked_ilog je None za nulu
    (buckets - 1)
        .checked_ilog(outcomes)
        .map_or(0, |power| power as i32 + 1)
}

/// Svaki poziv dobija drugačiji ulaz, da procesor ne nauči grananja.
fn inputs(layout: &str, size: i32) -> Vec<Input> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 11) % limit as u64) as i32
    };
    (0..CALLS)
        .map(|_| {
            let buckets = (size - below(size / 2 + 1)).max(1);
            match layout {
                "one" => {
                    let die = 51 + below(50);
                    (buckets, die, die + below(101 - die))
                }
                "hundred" => (buckets, 1, 100),
                _ => {
                    let die = 1 + below(100);
                    (buckets, die, die + below(101 - die))
                }
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &(buckets, die, test) in inputs {
                black_box(solve(black_box(buckets), black_box(die), black_box(test)));
            }
            start.elapsed().as_nanos() as f64 / inputs.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "one", "hundred"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("ilog", ilog as Solution)]) {
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={size:>5}  {name:<10} {ns:>9.1} ns");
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
