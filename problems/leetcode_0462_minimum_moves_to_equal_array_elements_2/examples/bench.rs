//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0462_minimum_moves_to_equal_array_elements_2 --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Rasporedi:
//! - `random`: slučajni brojevi od -10.000 do 10.000, bez reda (odgovor za
//!   najveći niz tada još staje u 32 bita);
//! - `sorted`: isti takvi, već uređeni;
//! - `few`: samo pet različitih vrednosti, bez reda.
//!
//! `checked` nije rešenje sa stranice: to je izabrano rešenje koje prvo
//! proveri da li je niz već uređen, pa tada samo pročita sredinu.

use leetcode_0462_minimum_moves_to_equal_array_elements_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn checked(mut nums: Vec<i32>) -> i32 {
    let half = nums.len() / 2;
    if !nums.windows(2).all(|pair| pair[0] <= pair[1]) {
        nums.select_nth_unstable(half);
    }
    let median = nums[half];
    nums.iter().map(|x| (x - median).abs()).sum()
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
    // Proba svakog cilja je kvadratna, pa joj ide manje nizova.
    let most = if name == "every_target" {
        1_000_000 / (n * n)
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
                        let mut nums: Vec<i32> = (0..n)
                            .map(|_| match layout {
                                "few" => below(5) * 1_000,
                                _ => below(20_001) - 10_000,
                            })
                            .collect();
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
    for layout in ["random", "sorted", "few"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("checked", checked as Solution)])
            {
                // Kvadratno: 100.000 brojeva je deset milijardi koraka.
                if name == "every_target" && n > 10_000 {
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
