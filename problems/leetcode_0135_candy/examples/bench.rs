//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0135_candy --example bench`
//!
//! Četiri rasporeda ocena, sve od 0 do 20.000:
//! - `random`: svaka ocena nezavisno slučajna;
//! - `hills`: usponi i padovi dužine od 1 do 100;
//! - `few`: samo ocene 0, 1 i 2, pa su susedi često jednaki;
//! - `falling`: ocene samo padaju, pa je ceo red jedan dug pad.

use leetcode_0135_candy::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 20_000];
/// Sporo rešenje se meri samo do ove dužine.
const SLOW: (&str, usize) = ("brute_force", 3_000);
const ROUNDS: usize = 15;

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    (0..count)
        .map(|_| {
            let (mut rating, mut left, mut rising) = (10_000, 0, true);
            (0..n)
                .map(|i| match layout {
                    "random" => next(20_001),
                    "few" => next(3),
                    "hills" => {
                        if left == 0 {
                            (left, rising) = (next(100) + 1, !rising);
                        }
                        left -= 1;
                        let step = next(3) + 1;
                        rating = (rating + if rising { step } else { -step }).clamp(0, 20_000);
                        rating
                    }
                    // Strogo opada: 20.000 mesta staje tačno u opseg ocena.
                    _ => 20_000 - i as i32,
                })
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali dovoljno malo da sve stane u keš.
    let size = (30_000 / n).clamp(4, 300);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000.min(4_000_000 / n as u32) {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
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
    for layout in ["random", "hills", "few", "falling"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == SLOW.0 && n > SLOW.1 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<16} {ns:>13.1} ns");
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
