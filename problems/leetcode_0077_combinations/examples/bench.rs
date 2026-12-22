//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0077_combinations --example bench`
//!
//! Na osi je n, a raspored određuje koliko se brojeva bira:
//! - `half`: k = n / 2, kombinacija je najviše;
//! - `two`: k = 2;
//! - `all_but_two`: k = n - 2, isto toliko kombinacija, ali dugačkih.
//!
//! Ulaz su samo dva broja, pa se za dato n i k ponavlja isti poziv.

use leetcode_0077_combinations::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [4, 6, 8, 10, 12, 16, 20];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solver, n: i32, k: i32) -> f64 {
    // Mnogo poziva po jednom čitanju sata, a malo kad je rezultat velik.
    let first = solve(n, k).len();
    let size = (4_000 / first).clamp(1, 300);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(10) {
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for _ in 0..size {
                    results.push(solve(black_box(n), black_box(k)));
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
    for layout in ["half", "two", "all_but_two"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let k = match layout {
                "half" => n / 2,
                "two" => 2,
                _ => n - 2,
            };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, n, k));
                println!("{layout:<12} n={n:>3}  {name:<17} {ns:>13.1} ns");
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
