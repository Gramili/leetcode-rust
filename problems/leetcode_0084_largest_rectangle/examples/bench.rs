//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0084_largest_rectangle --example bench`
//!
//! Tri rasporeda ulaza:
//! - `random`: visine su nasumične, od 0 do 10.000;
//! - `hill`: visine rastu do sredine, pa padaju, uz male neravnine;
//! - `low`: visine su od 8 do 10, pa ima mnogo jednakih stubova.

use leetcode_0084_largest_rectangle::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// `seed` je različit za svaki niz. Kad bi se merio stalno isti, procesor
/// bi grananja naučio napamet i ona ne bi koštala ništa.
fn input(layout: &str, n: usize, seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    (0..n)
        .map(|i| {
            let side = (2 * i).abs_diff(n);
            match layout {
                "random" => next(10_001),
                "hill" => ((n - side) * 8_000 / n) as i32 + next(2_000),
                _ => 8 + next(3),
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// oslobađanje niza da. Meri se prolaz kroz mnogo nizova odjednom, jer bi
/// samo čitanje sata trajalo duže od jednog kratkog poziva.
fn measure(solve: Solver, inputs: &[Vec<i32>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for nums in batch {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Gruba sila preko ove granice traje predugo.
fn too_slow(name: &str, _layout: &str, n: usize) -> bool {
    name == "brute_force" && n > 10_000
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "hill", "low"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Ukupno oko 100.000 brojeva, a najmanje tri niza.
            let count = (300_000 / n).clamp(3, 3_000) as u64;
            let inputs: Vec<_> = (0..count).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if too_slow(name, layout, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Gruba sila za dugačak niz traje desetine milisekundi, pa su
                // joj dovoljna tri niza.
                let few = name == "brute_force" && n >= 1_000;
                let used = if few { &inputs[..3] } else { &inputs[..] };
                let ns = measure(solve, used);
                println!("{layout:<8} n={n:>6}  {name:<16} {ns:>14.1} ns");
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
