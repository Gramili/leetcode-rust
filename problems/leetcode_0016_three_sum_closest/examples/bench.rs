//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0016_three_sum_closest --example bench`
//!
//! Dva rasporeda ulaza:
//! - `miss`: svi brojevi su deljivi sa 10, a cilj nije, pa tačan zbir ne
//!   postoji i mora da se stigne do kraja;
//! - `random`: nasumični brojevi, gde se tačan zbir često nađe rano.

use leetcode_0016_three_sum_closest::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;
/// Iznad ovoga gruba sila predugo traje; u JSON ide `null`.
const BRUTE_FORCE_LIMIT: usize = 1_000;

fn input(layout: &str, n: usize) -> (Vec<i32>, i32) {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut value = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % (2 * limit + 1)) as i32 - limit as i32
    };
    if layout == "random" {
        ((0..n).map(|_| value(1_000)).collect(), 1)
    } else {
        ((0..n).map(|_| 10 * value(100)).collect(), 4)
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere. Kratki pozivi se mere u grupi, jer bi inače samo
/// čitanje sata trajalo duže od njih.
fn measure(solve: Solver, nums: &[i32], target: i32) -> f64 {
    let start = Instant::now();
    black_box(solve(black_box(nums.to_vec()), black_box(target)));
    let size = if start.elapsed() > Duration::from_micros(200) {
        1
    } else {
        256
    };

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| nums.to_vec()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for input in batch {
                    results.push(solve(black_box(input), black_box(target)));
                }
                spent += start.elapsed();
                black_box(results);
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
    for layout in ["miss", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let (nums, target) = input(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &nums, target);
                println!("{layout:<7} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
