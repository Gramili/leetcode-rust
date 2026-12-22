//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0069_sqrt --example bench`
//!
//! Ovde je n sama vrednost broja x. Dva rasporeda ulaza:
//! - `random`: nasumičan broj od n / 2 do n, drugačiji u svakom pozivu;
//! - `square`: broj za jedan manji od potpunog kvadrata, najteži za
//!   zaokruživanje naniže.

use leetcode_0069_sqrt::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 10] = [
    1,
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    i32::MAX,
];
const CALLS: usize = 4_096;
const ROUNDS: usize = 25;

fn inputs(layout: &str, size: i32) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 11
    };
    (0..CALLS)
        .map(|_| {
            let x = size - (next() % (size as u64 / 2 + 1)) as i32;
            if layout == "square" {
                x.isqrt().pow(2) - 1
            } else {
                x
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solver, inputs: &[i32]) -> f64 {
    // Za spora rešenja je dovoljan deo ulaza.
    let start = Instant::now();
    for &x in &inputs[..16] {
        black_box(solve(black_box(x)));
    }
    let once = start.elapsed().as_nanos().max(16) as usize / 16;
    let used = &inputs[..(8_000_000 / once).clamp(64, CALLS)];

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &x in used {
                black_box(solve(black_box(x)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "square"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={size:>11}  {name:<14} {ns:>10.1} ns");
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
