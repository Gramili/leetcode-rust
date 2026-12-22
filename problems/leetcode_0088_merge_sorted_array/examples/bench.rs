//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0088_merge_sorted_array --example bench`
//!
//! Tri rasporeda ulaza; `n` je dužina prvog niza:
//! - `mixed`: oba niza su iste dužine, sa nasumičnim brojevima;
//! - `apart`: oba iste dužine, a svi brojevi drugog su manji od prvog;
//! - `short`: drugi niz je deset puta kraći od prvog.

use leetcode_0088_merge_sorted_array::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 200, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// `count` parova nizova. Kad bi se ponavljao isti par, procesor bi
/// grananja naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<(Vec<i32>, Vec<i32>)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as i32 & 0x1FFF_FFFF
    };
    let other = if layout == "short" { n / 10 } else { n };
    (0..count)
        .map(|_| {
            let shift = if layout == "apart" { 0x2000_0000 } else { 0 };
            let mut a: Vec<i32> = (0..n).map(|_| next() + shift).collect();
            let mut b: Vec<i32> = (0..other).map(|_| next()).collect();
            a.sort_unstable();
            b.sort_unstable();
            a.resize(n + other, 0);
            (a, b)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje i oslobađanje ulaza se ne
/// mere, jer rešenje dobija samo pozajmljene nizove.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata.
    let size = (20_000 / n).clamp(4, 500);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 20_000 {
                seed += 1;
                let mut batch = inputs(layout, n, size, seed);
                let start = Instant::now();
                for (a, b) in &mut batch {
                    let (m, n) = ((a.len() - b.len()) as i32, b.len() as i32);
                    solve(black_box(a), m, black_box(b), n);
                }
                spent += start.elapsed();
                black_box(batch);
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
    for layout in ["mixed", "apart", "short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<16} {ns:>12.1} ns");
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
