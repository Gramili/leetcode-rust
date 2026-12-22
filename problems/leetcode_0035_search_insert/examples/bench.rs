//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0035_search_insert --example bench`
//!
//! Dva rasporeda ulaza; traži se nasumičan broj, a otprilike svaki drugi
//! put on i postoji:
//! - `even`: brojevi su nasumični, dakle ravnomerno raspoređeni;
//! - `uneven`: razmaci naglo rastu, pa je većina brojeva na početku opsega.

use leetcode_0035_search_insert::{SOLUTIONS, Solver};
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
            let mut value = next(100) as i32;
            let mut nums = Vec::with_capacity(n);
            for i in 0..n {
                value += 1 + next(3) as i32;
                // Kriva koja dugo miruje, pa na kraju ode do milijardu.
                let lift = (i as f64 / n as f64).powi(8) * 1e9;
                nums.push(value + if layout == "uneven" { lift as i32 } else { 0 });
            }
            let target = nums[next(n)] + next(2) as i32;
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
    for layout in ["even", "uneven"] {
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
