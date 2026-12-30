//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0476_number_complement --example bench`
//!
//! `n` je broj cifara u binarnom zapisu, a vreme je za jedan broj. U
//! rasporedu `exact` svi brojevi imaju tačno n cifara, a u `mixed` od 1 do
//! n, izmešano.

use leetcode_0476_number_complement::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 7] = [1, 2, 4, 8, 16, 24, 31];
const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const WORK: usize = 50_000;

fn numbers(layout: &str, most: u32, state: &mut u64) -> Vec<i32> {
    let mut next = || {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        (*state >> 20) as u32
    };
    (0..WORK)
        .map(|_| {
            let digits = match layout {
                "exact" => most,
                _ => 1 + next() % most,
            };
            let top = 1 << (digits - 1);
            (top | next() & (top - 1)) as i32
        })
        .collect()
}

/// Medijana za jedan broj, u nanosekundama. Pozivi su vezani u lanac:
/// rezultat nije negativan, pa je `last >> 31` uvek nula i ne menja ulaz,
/// ali procesor mora da ga sačeka.
fn measure(solve: Solver, layout: &str, most: u32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(1) {
                let numbers = numbers(layout, most, &mut state);
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &num in &numbers {
                    last = solve(num ^ (last >> 31));
                }
                black_box(last);
                spent += start.elapsed();
                calls += WORK;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["exact", "mixed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>8.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
