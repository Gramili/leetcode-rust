//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0029_divide_integers --example bench`
//!
//! Ovde je n veličina količnika. Dva rasporeda ulaza:
//! - `random`: nasumičan količnik između n / 2 i n;
//! - `ones`: najveći količnik do n čije su sve binarne cifre jedinice.

use leetcode_0029_divide_integers::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 9] = [
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    1_000_000_000,
];
const ROUNDS: usize = 15;
/// Iznad ovoga oduzimanje predugo traje; u JSON ide `null`.
const SUBTRACTION_LIMIT: u32 = 100_000;
/// Jedan poziv traje kratko, pa se meri prolaz kroz mnogo parova.
const PAIRS: usize = 1_024;

/// Parovi (deljenik, delilac) čiji je količnik reda veličine n.
fn input(layout: &str, n: u32) -> Vec<(i32, i32)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: u32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % u64::from(limit)) as u32
    };
    (0..PAIRS)
        .map(|_| {
            let quotient = match layout {
                "random" => n / 2 + next(n - n / 2) + 1,
                _ => (1 << (n + 1).ilog2()) - 1,
            };
            let divisor = 1 + next(i32::MAX as u32 / quotient);
            let room = i32::MAX as u32 - quotient * divisor;
            let dividend = quotient * divisor + next(divisor).min(room);
            let sign = |x: u32, minus: bool| if minus { -(x as i32) } else { x as i32 };
            (sign(dividend, next(2) == 0), sign(divisor, next(2) == 0))
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, pairs: &[(i32, i32)]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(4) {
                let start = Instant::now();
                for &(dividend, divisor) in pairs {
                    black_box(solve(black_box(dividend), black_box(divisor)));
                }
                spent += start.elapsed();
                calls += pairs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "ones"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let pairs = input(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "repeated_subtraction" && n > SUBTRACTION_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &pairs);
                println!("{layout:<7} n={n:>10}  {name:<21} {ns:>12.1} ns");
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
