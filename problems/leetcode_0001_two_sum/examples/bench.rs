//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0001_two_sum --example bench`
//!
//! Dva rasporeda ulaza:
//! - `end`: par je na poslednja dva mesta, pa rešenje mora da prođe ceo niz;
//! - `middle`: par je na sredini, pa se vidi ko ume da stane ranije.

use leetcode_0001_two_sum::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
/// Preko ovoga gruba sila traje predugo; u JSON ide `null`.
const BRUTE_FORCE_MAX: usize = 10_000;
const ROUNDS: usize = 15;

fn input(n: usize, pair_at: usize) -> (Vec<i32>, i32) {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut nums: Vec<i32> = (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % 500_000_000) as i32
        })
        .collect();
    nums[pair_at] = -900_000_000;
    nums[pair_at + 1] = -800_000_000;
    (nums, -1_700_000_000)
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri.
fn measure(solve: Solver, nums: &[i32], target: i32) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch: Vec<Vec<i32>> = (0..64.min(1 + 20_000 / nums.len()))
                    .map(|_| nums.to_vec())
                    .collect();
                calls += batch.len() as u32;
                let start = Instant::now();
                for input in batch {
                    black_box(solve(black_box(input), black_box(target)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["end", "middle"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let pair_at = if layout == "end" { n - 2 } else { n / 2 - 1 };
            let (nums, target) = input(n, pair_at);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_MAX {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &nums, target);
                println!("{layout:<6}  n={n:>6}  {name:<18} {ns:>14.1} ns");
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
