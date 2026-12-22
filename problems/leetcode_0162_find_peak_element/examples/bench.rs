//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0162_find_peak_element --example bench`
//!
//! Tri rasporeda ulaza:
//! - `random`: nasumični brojevi, pa vrhova ima mnogo, i prvi je blizu;
//! - `mountain`: niz raste do jednog vrha na nasumičnom mestu, pa opada;
//! - `rising`: niz samo raste, pa je jedini vrh poslednji element.

use leetcode_0162_find_peak_element::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;

/// `count` nizova, svaki drugačiji. Kad bi se ponavljao isti, procesor bi
/// grananja naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 16) % limit
    };
    (0..count)
        .map(|_| match layout {
            "random" => {
                let mut nums: Vec<i32> = Vec::with_capacity(n);
                while nums.len() < n {
                    let v = next(1 << 31) as i32 - (1 << 30);
                    if nums.last() != Some(&v) {
                        nums.push(v);
                    }
                }
                nums
            }
            "mountain" => {
                // Koraci od 1 do 4 naviše do vrha, pa naniže.
                let peak = next(n as u64) as usize;
                let mut x = 0i32;
                (0..n)
                    .map(|i| {
                        let step = 1 + next(4) as i32;
                        x += if i <= peak { step } else { -step };
                        x
                    })
                    .collect()
            }
            _ => {
                let mut x = next(1000) as i32;
                (0..n)
                    .map(|_| {
                        x += 1 + next(4) as i32;
                        x
                    })
                    .collect()
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i njegovo
/// oslobađanje se ne mere: duže traju od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (30_000 / n).clamp(4, 500);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 20_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for nums in batch {
                        black_box(solve(black_box(nums)));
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
    for layout in ["random", "mountain", "rising"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<8}  n={n:>6}  {name:<14} {ns:>10.1} ns");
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
