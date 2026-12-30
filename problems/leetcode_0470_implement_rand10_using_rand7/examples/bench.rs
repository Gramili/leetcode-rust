//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0470_implement_rand10_using_rand7 --example bench`
//!
//! n je koliko se brojeva od 1 do 10 traži (zadatak dozvoljava do 100.000), a
//! vreme je za sve zajedno. Svaki poziv čeka rezultat prethodnog, jer
//! generator nastavlja od istog stanja. Rasporedi po ceni jednog `rand7`:
//! - `cheap`: SplitMix64, nekoliko nanosekundi, ugrađen u `rand10`;
//! - `costly`: isto, i još 100 praznih koraka, kao spor izvor slučajnosti.

use leetcode_0470_implement_rand10_using_rand7::{Rand7, reject_49, reuse_rest, two_factors};
use std::hint::{black_box, spin_loop};
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// Medijana za n rezultata, u nanosekundama.
fn measure(mut rand10: impl FnMut(&mut Rand7) -> i32, n: usize) -> f64 {
    let mut dice = Rand7::with_seed(0x2545_F491_4F6C_DD1D);
    let batch = (20_000 / n).max(1);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let start = Instant::now();
                for _ in 0..batch {
                    let mut sum = 0;
                    for _ in 0..n {
                        sum += rand10(&mut dice);
                    }
                    black_box(sum);
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn slow(dice: &mut Rand7) -> i32 {
    for _ in 0..100 {
        spin_loop();
    }
    dice.roll()
}

macro_rules! row {
    ($n:expr, $roll:path) => {
        [
            (
                "two_factors",
                measure(|d| two_factors::rand10(|| $roll(d)), $n),
            ),
            ("reject_49", measure(|d| reject_49::rand10(|| $roll(d)), $n)),
            (
                "reuse_rest",
                measure(|d| reuse_rest::rand10(|| $roll(d)), $n),
            ),
        ]
    };
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["cheap", "costly"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let row = match layout {
                "cheap" => row!(n, Rand7::roll),
                _ => row!(n, slow),
            };
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, ns) in row {
                println!("{layout:<6} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
