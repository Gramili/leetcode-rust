//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0151_reverse_words --example bench`
//!
//! Tri rasporeda ulaza; `n` je dužina celog teksta:
//! - `text`: reči od 1 do 9 znakova, sa po jednim razmakom;
//! - `spaces`: između reči od 1 do 6 razmaka, i razmaci na krajevima;
//! - `long`: reči od 100 do 400 znakova, sa po jednim razmakom.

use leetcode_0151_reverse_words::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    const ALPHABET: &[u8] = b"abcdefghijklmnopqrstuvwxyz0123456789";
    (0..count)
        .map(|_| {
            let mut text = Vec::with_capacity(n);
            if layout == "spaces" {
                text.resize(next(4), b' ');
            }
            while text.len() < n {
                let word = match layout {
                    "long" => 100 + next(301),
                    _ => 1 + next(9),
                };
                for _ in 0..word.min(n - text.len()) {
                    text.push(ALPHABET[next(ALPHABET.len())]);
                }
                let gap = if layout == "spaces" { 1 + next(6) } else { 1 };
                let gap = gap.min(n - text.len());
                text.extend(std::iter::repeat_n(b' ', gap));
            }
            String::from_utf8(text).unwrap()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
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
    for layout in ["text", "spaces", "long"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<17} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
