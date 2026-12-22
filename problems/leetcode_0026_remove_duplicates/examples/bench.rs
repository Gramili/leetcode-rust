//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0026_remove_duplicates --example bench`
//!
//! Četiri rasporeda ulaza:
//! - `bounded`: vrednosti od -100 do 100, kao u zadatku, pa su grupe duge;
//! - `few`: samo pet različitih vrednosti, takođe dozvoljeno u zadatku;
//! - `pairs`: svaki sledeći broj je nov sa verovatnoćom jedan prema dva;
//! - `distinct`: nema nijednog duplikata.

use leetcode_0026_remove_duplicates::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000];
const ROUNDS: usize = 15;

/// `seed` je različit za svaki niz. Kad bi se merio stalno isti, procesor bi
/// kraće nizove naučio napamet i grananja ne bi koštala ništa.
fn input(layout: &str, n: usize, seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    match layout {
        "bounded" | "few" => {
            let half = if layout == "few" { 2 } else { 100 };
            let mut nums: Vec<i32> = (0..n).map(|_| next(2 * half as u64 + 1) - half).collect();
            nums.sort_unstable();
            nums
        }
        "pairs" => {
            let mut value = 0;
            (0..n)
                .map(|_| {
                    value += next(2);
                    value
                })
                .collect()
        }
        _ => (0..n as i32).collect(),
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// niza se ne mere. Meri se prolaz kroz mnogo nizova odjednom, jer bi samo
/// čitanje sata trajalo duže od jednog kratkog poziva.
fn measure(solve: Solver, inputs: &[Vec<i32>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let mut batch = inputs.to_vec();
                let start = Instant::now();
                for nums in &mut batch {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed();
                black_box(batch);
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
    for layout in ["bounded", "few", "pairs", "distinct"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Ukupno oko 100.000 brojeva, a najmanje tri niza.
            let count = (100_000 / n).clamp(3, 2_000) as u64;
            let inputs: Vec<_> = (0..count).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
