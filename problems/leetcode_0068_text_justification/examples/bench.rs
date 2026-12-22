//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0068_text_justification --example bench`
//!
//! Tri rasporeda ulaza; `n` je broj reči, a zadatak dozvoljava do 300:
//! - `text`: reči od 1 do 9 slova, širina 60;
//! - `letters`: sve reči imaju jedno slovo, širina 100, pa je praznina mnogo;
//! - `narrow`: reči od 1 do 20 slova, širina 20, pa su redovi kratki.

use leetcode_0068_text_justification::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 100, 300, 1_000];
const ROUNDS: usize = 15;

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<(Vec<String>, i32)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let (longest, width) = match layout {
        "text" => (9, 60),
        "letters" => (1, 100),
        _ => (20, 20),
    };
    (0..count)
        .map(|_| {
            let words = (0..n)
                .map(|_| "abcdefghijklmnopqrst"[..1 + next(longest)].to_string())
                .collect();
            (words, width)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje ulaza je deo rešenja i meri se.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata.
    let size = (6_000 / n).clamp(4, 300);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 10_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (words, width) in batch {
                    results.push(solve(black_box(words), width));
                }
                spent += start.elapsed();
                black_box(results);
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Da alokator oslobođenu memoriju ne vraća sistemu između krugova, jer
    // se to nekim rešenjima desi, a nekim ne. Važi za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let mut sections = Vec::new();
    for layout in ["text", "letters", "narrow"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>5}  {name:<15} {ns:>11.1} ns");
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
