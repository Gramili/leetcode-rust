//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0258_add_digits --example bench`
//!
//! Na osi je broj cifara. Rasporedi: `digits` su brojevi sa tačno toliko
//! cifara, a `mixed` sa najviše toliko, svaka dužina podjednako često, pa
//! procesor ne može da nauči kada petlja staje.

use leetcode_0258_add_digits::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const LENGTHS: [u32; 6] = [1, 2, 3, 5, 7, 10];
const ROUNDS: usize = 15;
/// Dovoljno različitih brojeva da ih procesor ne nauči napamet.
const COUNT: usize = 1 << 16;

fn numbers(layout: &str, length: u32) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    (0..COUNT)
        .map(|_| {
            let digits = match layout {
                "mixed" => 1 + below(length.into()) as u32,
                _ => length,
            };
            let low = if digits == 1 {
                0
            } else {
                10_u64.pow(digits - 1)
            };
            let high = 10_u64.pow(digits).min(1 << 31);
            (low + below(high - low)) as i32
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, numbers: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                for &num in numbers {
                    black_box(solve(black_box(num)));
                }
                spent += start.elapsed();
                calls += numbers.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "digits"] {
        let mut rows = Vec::new();
        for n in LENGTHS {
            let numbers = numbers(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &numbers);
                println!("{layout:<6} n={n:>2}  {name:<11} {ns:>7.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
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
