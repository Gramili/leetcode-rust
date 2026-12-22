//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0051_n_queens --example bench`
//!
//! Ulaz je samo n, pa rasporeda nema. Zadatak dozvoljava n do 9; veći su tu
//! da se vidi kako vreme raste. Svi redosledi se mere do 9.

use leetcode_0051_n_queens::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 8] = [4, 5, 6, 7, 8, 9, 10, 11];
const ROUNDS: usize = 15;

/// Čitanje sata traje oko mikrosekunde, pa se kratki pozivi mere u grupi.
fn group(n: i32) -> usize {
    match n {
        ..=6 => 256,
        7..=8 => 32,
        _ => 1,
    }
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solver, n: i32) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let mut results = Vec::with_capacity(group(n));
                let start = Instant::now();
                for _ in 0..group(n) {
                    results.push(solve(black_box(n)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += group(n) as u32;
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
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            if name == "all_orders" && n > 9 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = in_fresh_process(&format!("{n}/{name}"), || measure(solve, n));
            println!("n={n:>2}  {name:<12} {ns:>14.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"all\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
