//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0095_unique_bst_2 --example bench`
//!
//! Ulaz je samo n, pa je raspored jedan. Zadatak dozvoljava n do 8; 10 je
//! tu da se vidi kako vreme raste dalje.

use leetcode_0095_unique_bst_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 9] = [1, 2, 3, 4, 5, 6, 7, 8, 10];
const ROUNDS: usize = 25;

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri,
/// jer ga obavlja onaj ko je stabla tražio.
fn measure(solve: Solver, n: i32) -> f64 {
    // Mnogo poziva po jednom čitanju sata, a malo kad je rezultat velik.
    let calls = (20_000 >> (2 * n as u32 - 2)).clamp(1, 1_000) as usize;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut done) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(12) {
                // Veliki zahtev natera alokator da spoji sitne oslobođene
                // komade, pa svaki krug kreće od uredne memorije.
                black_box(Vec::<u8>::with_capacity(100_000));
                let mut results = Vec::with_capacity(calls);
                let start = Instant::now();
                for _ in 0..calls {
                    results.push(solve(black_box(n)));
                }
                spent += start.elapsed();
                black_box(results);
                done += calls;
            }
            spent.as_nanos() as f64 / done as f64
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
            let ns = in_fresh_process(&format!("{n}/{name}"), || measure(solve, n));
            println!("n={n:>3}  {name:<16} {ns:>13.1} ns");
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
        format!("{{\n  \"any\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
