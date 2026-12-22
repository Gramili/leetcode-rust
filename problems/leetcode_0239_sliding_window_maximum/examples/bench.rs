//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0239_sliding_window_maximum --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000), a brojevi su od −10.000
//! do 10.000. Dva prozora, `wide` (k = n / 2) i `narrow` (k = 8), i po tri
//! rasporeda:
//! - `random`: nasumični brojevi;
//! - `rising`: rastu, pa u gomili ostane svaki broj, a u redu samo jedan;
//! - `falling`: opadaju, pa red drži ceo prozor, a vrh gomile u svakom
//!   koraku zastari.

use leetcode_0239_sliding_window_maximum::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize, k: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % 20_001) as i32 - 10_000
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut nums: Vec<i32> = (0..n).map(|_| next()).collect();
                        match layout {
                            "rising" => nums.sort_unstable(),
                            "falling" => nums.sort_unstable_by(|a, b| b.cmp(a)),
                            _ => {}
                        }
                        nums
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(nums, black_box(k as i32)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for width in ["wide", "narrow"] {
        for layout in ["random", "rising", "falling"] {
            let mut rows = Vec::new();
            for n in SIZES {
                let k = if width == "wide" { n / 2 } else { 8 };
                let mut fields = vec![format!("\"n\": {n}")];
                for (name, solve) in SOLUTIONS {
                    // 100.000 brojeva i prozor od pola niza: 2,5 milijardi
                    // koraka po pozivu.
                    if name == "brute_force" && width == "wide" && n > 10_000 {
                        fields.push(format!("\"{name}\": null"));
                        continue;
                    }
                    let ns = measure(solve, layout, n, k);
                    println!("{layout:<7} k={k:>6} n={n:>7}  {name:<15} {ns:>13.1} ns");
                    fields.push(format!("\"{name}\": {ns:.1}"));
                }
                rows.push(format!("    {{{}}}", fields.join(", ")));
            }
            sections.push(format!(
                "  \"{width}_{layout}\": [\n{}\n  ]",
                rows.join(",\n")
            ));
        }
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
