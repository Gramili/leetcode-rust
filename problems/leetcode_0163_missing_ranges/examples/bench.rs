//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0163_missing_ranges --example bench`
//!
//! Tri rasporeda, n brojeva u nizu:
//! - `every_third`: svaka treća vrednost, pa ima n + 1 rupa;
//! - `few_gaps`: skoro sve vrednosti su tu, nedostaju samo dve, pa su
//!   rupe tri ili manje;
//! - `wide`: brojevi su rasuti po opsegu od 30 · n vrednosti.
//!
//! Zadatak dozvoljava do 100 brojeva; veće n pokazuje samo kako raste.
//! Svaki poziv dobija drugi ulaz iz zalihe od osam.

use leetcode_0163_missing_ranges::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [&str; 3] = ["every_third", "few_gaps", "wide"];
const SIZES: [usize; 5] = [10, 30, 100, 1_000, 10_000];
const POOL: u64 = 8;
const ROUNDS: usize = 15;

struct Input {
    nums: Vec<i32>,
    lower: i32,
    upper: i32,
}

fn input(layout: &str, n: usize, seed: u64) -> Input {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    let mut next = move |m: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state % m
    };
    let n32 = n as i32;
    let shift = next(1_000) as i32 - 500;
    match layout {
        "every_third" => Input {
            nums: (0..n32).map(|k| 3 * k + 1 + shift).collect(),
            lower: shift,
            upper: 3 * n32 + shift,
        },
        "few_gaps" => {
            // n + 2 uzastopnih, pa se izbace dva na slučajnim mestima.
            let mut nums: Vec<i32> = (0..n32 + 2).map(|k| k + shift).collect();
            for _ in 0..2 {
                nums.remove(next(nums.len() as u64) as usize);
            }
            Input {
                nums,
                lower: shift,
                upper: n32 + 1 + shift,
            }
        }
        _ => {
            let span = 30 * n as u64;
            let mut nums: Vec<i32> = (0..n).map(|_| next(span) as i32 + shift).collect();
            nums.sort_unstable();
            nums.dedup();
            Input {
                nums,
                lower: shift,
                upper: span as i32 - 1 + shift,
            }
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// njegovo oslobađanje i pravljenje izlaza da.
fn measure(solve: Solver, pool: &[Input], n: usize) -> f64 {
    let size = 64.min(1 + 200_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(20) {
                let batch: Vec<&Input> = (0..size).map(|k| &pool[k % pool.len()]).collect();
                let copies: Vec<Vec<i32>> = batch.iter().map(|i| i.nums.clone()).collect();
                let start = Instant::now();
                for (nums, inp) in copies.into_iter().zip(&batch) {
                    black_box(solve(
                        black_box(nums),
                        black_box(inp.lower),
                        black_box(inp.upper),
                    ));
                }
                spent += start.elapsed();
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
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let pool: Vec<Input> = (0..POOL).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &pool, n);
                println!("{layout:<11} n={n:>6}  {name:<15} {ns:>13.1} ns");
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
