//! Meri oba rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0171_excel_sheet_column_number --example bench`
//!
//! `n` je broj slova u nazivu, od 1 do 7 (toliko ih ima najveći ulaz).

use leetcode_0171_excel_sheet_column_number::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const ROUNDS: usize = 15;
const BATCH: usize = 2_000;

/// Različiti nazivi od `n` slova. Kod sedam slova prvo slovo je najviše E,
/// da bi broj stao u `i32`.
fn inputs(n: usize, seed: u64) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    (0..BATCH)
        .map(|_| {
            (0..n)
                .map(|at| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    let letters = if n == 7 && at == 0 { 5 } else { 26 };
                    char::from(b'A' + ((state >> 20) % letters) as u8)
                })
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje ulaznog teksta se ne
/// meri: duže je od samog računa, a isto za oba rešenja.
fn measure(solve: Solver, n: usize) -> f64 {
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                seed += 1;
                let batch = inputs(n, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for title in batch {
                        black_box(solve(black_box(title)));
                    }
                    start.elapsed()
                });
                calls += BATCH;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in 1..=7 {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = measure(solve, n);
            println!("n={n}  {name:<14} {ns:>8.2} ns");
            fields.push(format!("\"{name}\": {ns:.2}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = format!("{{\n  \"random\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, body).expect("upis bench.json");
    println!("-> {path}");
}
