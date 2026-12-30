//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0414_third_maximum_number --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 10.000). Rasporedi: `random` su
//! brojevi iz celog raspona, `rising` je rastući niz, gde svaki broj menja
//! sva tri mesta, a `few` ima samo četiri različite vrednosti.
//!
//! Dva načina nisu rešenja sa stranice: `option` je `three_variables` sa
//! `Option<i32>` i praznim mestom `None`, a `top_down` je isti postupak kao
//! `option`, ali poređenje kreće od najvećeg.

use leetcode_0414_third_maximum_number::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [3, 10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn option(nums: Vec<i32>) -> i32 {
    let (mut first, mut second, mut third) = (None, None, None);
    for x in nums {
        let x = Some(x);
        if x <= third {
            continue;
        }
        if x > first {
            (first, second, third) = (x, first, second);
        } else if x > second && x < first {
            (second, third) = (x, second);
        } else if x < second {
            third = x;
        }
    }
    third.or(first).unwrap()
}

fn top_down(nums: Vec<i32>) -> i32 {
    let (mut first, mut second, mut third) = (None, None, None);
    for x in nums {
        let x = Some(x);
        if x == first || x == second {
            continue;
        }
        if x > first {
            (first, second, third) = (x, first, second);
        } else if x > second {
            (second, third) = (x, second);
        } else if x > third {
            third = x;
        }
    }
    third.or(first).unwrap()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 20
    };
    let batch = (100_000 / n).clamp(1, 2_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut last = next() as i32 / 2;
                        (0..n)
                            .map(|_| match layout {
                                "rising" => {
                                    last += 1 + next() as i32 % 9 + 9;
                                    last
                                }
                                "few" => next() as i32 & 3,
                                _ => next() as i32,
                            })
                            .collect()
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
    for layout in ["random", "rising", "few"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [
                ("option", option as Solution),
                ("top_down", top_down as Solution),
            ];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<15} {ns:>11.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da premeštanje projekta ne smeta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
