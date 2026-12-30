//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0463_island_perimeter --example bench`
//!
//! n je strana kvadratne mreže, najviše 100, dakle do 10.000 polja:
//! - `random`: nasumično ostrvo na oko pola mreže, razuđene obale;
//! - `full`: sve je kopno;
//! - `comb`: češalj, najduža obala;
//! - `speck`: jedno polje kopna, u sredini mora.

use leetcode_0463_island_perimeter::{SOLUTIONS, Solver, grow};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1, 3, 10, 30, 100];
const ROUNDS: usize = 15;

type Grid = Vec<Vec<i32>>;

fn make(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Grid {
    if layout == "random" {
        return grow(n, n, (n * n).div_ceil(2), below);
    }
    let land = |r: usize, c: usize| match layout {
        "full" => true,
        "comb" => r == n - 1 || c.is_multiple_of(2),
        _ => r == n / 2 && c == n / 2,
    };
    (0..n)
        .map(|r| (0..n).map(|c| i32::from(land(r, c))).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. U grupi su različita nasumična
/// ostrva; ostali rasporedi za datu veličinu imaju samo jedno.
fn measure(solve: Solver, inputs: &[Grid]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for grid in batch {
                    black_box(solve(black_box(grid)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let mut sections = Vec::new();
    for layout in ["random", "full", "comb", "speck"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = 256.min(4 + 40_000 / (n * n));
            let inputs: Vec<_> = (0..count).map(|_| make(layout, n, &mut below)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>4}  {name:<15} {ns:>11.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
