//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0338_counting_bits --example bench`
//!
//! n je najveći broj, dakle odgovor ima n + 1 mesto; zadatak dozvoljava do
//! 100.000. Svaki poziv dobija malo drugačije n, od n − n/8 do n, da
//! procesor ne nauči dužine petlji.
//!
//! Još tri načina nisu rešenja sa stranice: `library` zove `count_ones` za
//! svaki broj, `clear_lowest` čita odgovor za broj bez najniže jedinice, a
//! `pairs` je `half` koji od jednog odgovora upiše dva.

use leetcode_0338_counting_bits::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [1, 10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn library(n: i32) -> Vec<i32> {
    (0..=n).map(|i| i.count_ones() as i32).collect()
}

fn clear_lowest(n: i32) -> Vec<i32> {
    let mut answer = vec![0; n as usize + 1];
    for i in 1..answer.len() {
        answer[i] = answer[i & (i - 1)] + 1;
    }
    answer
}

fn pairs(n: i32) -> Vec<i32> {
    let mut answer = vec![0; n as usize + 1];
    for i in 0..answer.len().div_ceil(2) {
        let ones = answer[i];
        answer[2 * i] = ones;
        if let Some(odd) = answer.get_mut(2 * i + 1) {
            *odd = ones + 1;
        }
    }
    answer
}

/// Medijana po pozivu, u nanosekundama; ulazi i oslobađanje odgovora.
fn measure(solve: Solution, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let batch = (400_000 / n).clamp(1, 4_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<i32> = (0..batch)
                    .map(|_| {
                        state ^= state << 13;
                        state ^= state >> 7;
                        state ^= state << 17;
                        (n - (state >> 20) as usize % (n / 8 + 1)) as i32
                    })
                    .collect();
                let start = Instant::now();
                for n in inputs {
                    black_box(solve(black_box(n)));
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
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain([
            ("library", library as Solution),
            ("clear_lowest", clear_lowest as Solution),
            ("pairs", pairs as Solution),
        ]) {
            let ns = measure(solve, n);
            println!("n={n:>7}  {name:<12} {ns:>12.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!("{{\n  \"all\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
