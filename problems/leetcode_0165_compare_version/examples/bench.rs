//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0165_compare_version --example bench`
//!
//! Tri rasporeda ulaza; `n` je dužina duže verzije, najviše 500 kao u zadatku.
//! Revizije su brojevi od 0 do 9999, ponekad sa vodećim nulama:
//! - `equal`: iste vrednosti, drugačije vodeće nule (odgovor 0);
//! - `differ`: jedna revizija na slučajnom mestu je veća za jedan;
//! - `zeros`: druga verzija je prva, pa niz revizija `.0` do dužine `n`.

use leetcode_0165_compare_version::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 6] = [10, 30, 100, 200, 300, 500];
const ROUNDS: usize = 15;

/// `count` različitih parova. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<(String, String)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    // revizija kao tekst: 1 do 4 cifre, i ponekad jedna ili dve vodeće nule
    let write = |value: usize, next: &mut dyn FnMut(usize) -> usize| {
        let zeros = if next(4) == 0 { 1 + next(2) } else { 0 };
        format!("{}{value}", "0".repeat(zeros))
    };
    (0..count)
        .map(|_| {
            let target = if layout == "zeros" { n / 2 } else { n };
            let mut values = Vec::new();
            let mut length = 0;
            while length + 6 <= target.max(6) {
                let value = [next(10), next(100), next(10_000)][next(3)];
                values.push(value);
                // cifre, najviše dve vodeće nule i tačka
                length += value.to_string().len() + 3;
            }
            let mut a: Vec<String> = values.iter().map(|&v| write(v, &mut next)).collect();
            let mut b: Vec<String> = values.iter().map(|&v| write(v, &mut next)).collect();
            match layout {
                "differ" => {
                    let at = next(values.len());
                    b[at] = (values[at] + 1).to_string();
                    if next(2) == 1 {
                        std::mem::swap(&mut a, &mut b);
                    }
                }
                "zeros" => {
                    while b.iter().map(|r| r.len() + 1).sum::<usize>() + 2 <= n {
                        b.push("0".to_string());
                    }
                }
                _ => {}
            }
            (a.join("."), b.join("."))
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = 300;
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) && calls < 10_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for (a, b) in batch {
                        black_box(solve(black_box(a), black_box(b)));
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
    for layout in ["equal", "differ", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>4}  {name:<14} {ns:>10.1} ns");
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
