//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0453_minimum_moves_to_equal_array_elements --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Rasporedi:
//! - `random`: nasumični brojevi od 0 do 999, bez reda;
//! - `sorted`: isti takvi, već uređeni, što uređivanju najviše odgovara;
//! - `close`: brojevi 0, 1 i 2, pa je poteza oko n.
//!
//! Još dva načina nisu rešenja sa stranice nego oblici izabranog:
//! `two_passes` prvo nađe najmanji pa sabira razlike, a `wide_sum` sabira
//! u 64 bita, pa se zbir ne preliva.

use leetcode_0453_minimum_moves_to_equal_array_elements::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn two_passes(nums: Vec<i32>) -> i32 {
    let min = nums.iter().copied().min().unwrap_or(0);
    nums.iter().map(|x| x - min).sum()
}

fn wide_sum(nums: Vec<i32>) -> i32 {
    let n = nums.len() as i64;
    let (mut sum, mut min) = (0_i64, i32::MAX);
    for x in nums {
        sum += i64::from(x);
        min = min.min(x);
    }
    (sum - n * i64::from(min)) as i32
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(name: &str, solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    // Izvođenje poteza traje i više milisekundi, pa mu ide manje nizova.
    let most = if name == "simulate" {
        1_000 / n
    } else {
        100_000 / n
    };
    let batch = most.clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let limit = if layout == "close" { 3 } else { 1_000 };
                        let mut nums: Vec<i32> = (0..n).map(|_| below(limit)).collect();
                        if layout == "sorted" {
                            nums.sort_unstable();
                        }
                        nums
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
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
    for layout in ["random", "sorted", "close"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("two_passes", two_passes as Solution),
                ("wide_sum", wide_sum as Solution),
            ]) {
                // Poteza je oko 500 · n, a kod bliskih brojeva oko n; svaki
                // potez prolazi kroz ceo niz.
                let most = if layout == "close" { 1_000 } else { 100 };
                if name == "simulate" && n > most {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, solve, layout, n);
                println!("{layout:<6} n={n:>7}  {name:<13} {ns:>13.1} ns");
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
