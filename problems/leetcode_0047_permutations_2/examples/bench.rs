//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0047_permutations_2 --example bench`
//!
//! Na osi je broj elemenata, najviše 8, koliko dozvoljava i zadatak.
//! - `distinct`: svi brojevi su različiti, pa duplikata nema;
//! - `pairs`: svaka vrednost se javlja dvaput;
//! - `equal`: svi brojevi su jednaki, pa postoji samo jedan redosled.

use leetcode_0047_permutations_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [2, 3, 4, 5, 6, 7, 8];
const ROUNDS: usize = 15;

/// Svaki poziv u krugu dobija drugačiji niz; dugih je manje zbog memorije.
fn inputs(layout: &str, n: usize) -> Vec<Vec<i32>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % limit as u64) as usize
    };
    (0..if n < 7 { 32 } else { 4 })
        .map(|_| {
            // Nasumično izmešane vrednosti; od njih se uzimaju prve.
            let mut values: Vec<i32> = (-10..=10).collect();
            for at in (1..values.len()).rev() {
                values.swap(at, next(at + 1));
            }
            let mut nums: Vec<i32> = (0..n)
                .map(|at| match layout {
                    "distinct" => values[at],
                    "pairs" => values[at / 2],
                    _ => values[0],
                })
                .collect();
            for at in (1..n).rev() {
                nums.swap(at, next(at + 1));
            }
            nums
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere.
fn measure(solve: Solver, inputs: &[Vec<i32>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.to_vec();
                let mut results = Vec::with_capacity(batch.len());
                let start = Instant::now();
                for nums in batch {
                    results.push(solve(black_box(nums)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    // Alokator oslobođenu memoriju inače ume da vrati sistemu, pa je u
    // sledećem krugu ponovo traži stranicu po stranicu. To se nekim
    // rešenjima desi, a nekim ne, i razlika ume da bude 70 %. Uz ove
    // vrednosti memorija ostaje u programu. Važe za procese koji mere.
    for name in ["MALLOC_TRIM_THRESHOLD_", "MALLOC_MMAP_THRESHOLD_"] {
        // SAFETY: program ima samo jednu nit.
        unsafe { std::env::set_var(name, "1000000000") };
    }
    let mut sections = Vec::new();
    for layout in ["distinct", "pairs", "equal"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs = inputs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs));
                println!("{layout:<9} n={n:>2}  {name:<18} {ns:>12.1} ns");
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
