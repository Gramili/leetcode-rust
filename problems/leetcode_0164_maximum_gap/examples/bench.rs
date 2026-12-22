//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0164_maximum_gap --example bench`
//!
//! Tri rasporeda ulaza dužine n:
//! - `uniform`: brojevi bilo gde od 0 do 10⁹;
//! - `dense`: brojevi od 0 do n, sa mnogo ponavljanja;
//! - `clusters`: deset gustih gomila, razbacanih po celom opsegu, pa je
//!   većina kanti prazna.
//!
//! Svaki poziv dobija drugi ulaz iz zalihe od osam, da procesor ne nauči
//! grananja napamet. Zadatak dozvoljava do 100.000 brojeva.

use leetcode_0164_maximum_gap::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [&str; 3] = ["uniform", "dense", "clusters"];
const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
/// Preko ovoga kvadratno rešenje traje predugo; u JSON ide `null`.
const SUCCESSOR_MAX: usize = 1_000;
const POOL: u64 = 8;
const ROUNDS: usize = 15;

fn input(layout: &str, n: usize, seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    let mut next = move |m: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state % m
    };
    match layout {
        "uniform" => (0..n).map(|_| next(1_000_000_001) as i32).collect(),
        "dense" => (0..n).map(|_| next(n as u64 + 1) as i32).collect(),
        _ => {
            let centers: Vec<u64> = (0..10).map(|_| next(999_000_000)).collect();
            (0..n)
                .map(|_| (centers[next(10) as usize] + next(1_000_000)) as i32)
                .collect()
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// njegovo oslobađanje da, jer ga funkcija dobija u vlasništvo.
fn measure(solve: Solver, pool: &[Vec<i32>], n: usize) -> f64 {
    let size = 64.min(1 + 200_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(20) {
                let batch: Vec<Vec<i32>> =
                    (0..size).map(|k| pool[k % pool.len()].clone()).collect();
                let start = Instant::now();
                for nums in batch {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed();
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
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let pool: Vec<Vec<i32>> = (0..POOL).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "successor" && n > SUCCESSOR_MAX {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &pool, n);
                println!("{layout:<8} n={n:>6}  {name:<11} {ns:>13.1} ns");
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
