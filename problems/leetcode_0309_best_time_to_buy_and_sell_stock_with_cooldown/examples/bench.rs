//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0309_best_time_to_buy_and_sell_stock_with_cooldown --example bench`
//!
//! Tri rasporeda cena, sve od 0 do 1.000:
//! - `random`: svaki dan nezavisno slučajna cena;
//! - `walk`: slučajan hod, svakog dana pomak do ±20, kao prava berza;
//! - `falling`: cena uglavnom pada, pa zarade skoro nema.

use leetcode_0309_best_time_to_buy_and_sell_stock_with_cooldown::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [3, 10, 20, 100, 1_000, 5_000];
/// Eksponencijalno rešenje se meri samo do ove dužine.
const SLOW: (&str, usize) = ("brute_force", 20);
const ROUNDS: usize = 15;

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    (0..count)
        .map(|_| {
            let mut price = 500;
            (0..n)
                .map(|_| match layout {
                    "random" => next(1_001),
                    "walk" => {
                        price = (price + next(41) - 20).clamp(0, 1_000);
                        price
                    }
                    // Pad od 0 do 2, uz retka mala povećanja.
                    _ => {
                        price = (price - next(3) + 3 * (next(8) == 0) as i32).clamp(0, 1_000);
                        price
                    }
                })
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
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
    for layout in ["random", "walk", "falling"] {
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
