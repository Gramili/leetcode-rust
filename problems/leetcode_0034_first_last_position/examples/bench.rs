//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0034_first_last_position --example bench`
//!
//! Tri rasporeda ulaza:
//! - `short`: svaki broj se pojavljuje do pet puta, a traži se postojeći;
//! - `long`: jedna grupa zauzima pola niza, i traži se baš ona;
//! - `miss`: kao prvi, ali traženog broja nema.

use leetcode_0034_first_last_position::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
const ROUNDS: usize = 15;

/// `count` pitanja, svako sa svojim nizom i svojim traženim brojem. Kad bi
/// se ponavljalo isto pitanje, procesor bi grananja naučio napamet.
fn questions(layout: &str, n: usize, count: usize, seed: u64) -> Vec<(Vec<i32>, i32)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            // Postoje samo parni brojevi, pa neparnog sigurno nema.
            let mut nums = Vec::with_capacity(n);
            let mut value = 0;
            let (start, middle) = (next(n - n / 2 + 1), i32::MAX / 2);
            while nums.len() < n {
                let mut group = 1 + next(5);
                if layout == "long" && nums.len() >= start && value < middle {
                    (value, group) = (middle - 1, n / 2);
                }
                let group = group.min(n - nums.len());
                nums.extend(std::iter::repeat_n(value, group));
                value += 2;
            }
            let target = match layout {
                "short" => nums[next(n)],
                "long" => middle - 1,
                _ => nums[next(n)] + 1,
            };
            (nums, target)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i njegovo
/// oslobađanje se ne mere: duže traju od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali dovoljno malo da sve stane u keš.
    let size = (30_000 / n).clamp(4, 500);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000.min(4_000_000 / n as u32) {
                seed += 1;
                let batch = questions(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for (nums, target) in batch {
                        black_box(solve(black_box(nums), black_box(target)));
                    }
                    start.elapsed()
                });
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
    for layout in ["short", "long", "miss"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>6}  {name:<14} {ns:>12.1} ns");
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
