//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0168_excel_column_title --example bench`
//!
//! `n` je gornja granica: svaki poziv dobija slučajan broj između n/2 i n.
//! Poslednji red je najveći dozvoljen ulaz, 2^31 - 1.

use leetcode_0168_excel_column_title::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [i32; 10] = [
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    1_000_000_000,
    i32::MAX,
];
const ROUNDS: usize = 15;

/// Brojanje od A je linearno u samom broju: za 10^8 bi jedan poziv trajao
/// desetinama milisekundi.
fn too_slow(name: &str, n: i32) -> bool {
    name == "count_up" && n > 10_000_000
}

/// `count` različitih brojeva. Kad bi se ponavljao isti, procesor bi
/// grananja naučio napamet.
fn inputs(n: i32, count: usize, seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let half = n as u64 / 2;
    (0..count)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (half + 1 + (state >> 20) % (n as u64 - half)) as i32
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri:
/// traje duže od samog računa.
fn measure(name: &str, solve: Solver, n: i32) -> f64 {
    let size = if name == "count_up" {
        (3_000_000 / n as usize).clamp(1, 300)
    } else {
        300
    };
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000 {
                seed += 1;
                let batch = inputs(n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for &number in &batch {
                        black_box(solve(black_box(number)));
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
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            if too_slow(name, n) {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(name, solve, n);
            println!("n={n:>10}  {name:<13} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = format!("{{\n  \"column\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, body).expect("upis bench.json");
    println!("-> {path}");
}
