//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0248_strobogrammatic_number_3 --example bench`
//!
//! n je broj cifara gornje granice (zadatak dozvoljava do 15). Rasporedi:
//! - `wide`: donja granica je 0, a gornja nasumičan broj sa n cifara;
//! - `narrow`: obe imaju n cifara, a između njih je najviše 100 brojeva.

use leetcode_0248_strobogrammatic_number_3::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 9] = [1, 2, 3, 4, 6, 8, 10, 12, 15];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge granice.
fn measure(name: &str, solve: Solution, layout: &str, n: u32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 11) % limit
    };
    // koliko poziva staje u jedan krug, prema očekivanom trajanju
    let batch = match (name, layout) {
        ("digit_dp", _) | ("brute_force", "narrow") => 1_000,
        ("brute_force", _) => (100_000 / 10_usize.pow(n)).clamp(1, 1_000),
        _ => (20_000 / 5_usize.pow(n / 2)).clamp(1, 1_000),
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<(String, String)> = (0..batch)
                    .map(|_| {
                        let first = if n == 1 { 0 } else { 10_u64.pow(n - 1) };
                        let a = first + below(10_u64.pow(n) - first);
                        let low = if layout == "wide" {
                            0
                        } else {
                            a.saturating_sub(below(100)).max(first)
                        };
                        (low.to_string(), a.to_string())
                    })
                    .collect();
                let start = Instant::now();
                for (low, high) in inputs {
                    black_box(solve(black_box(low), black_box(high)));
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

fn main() {
    let mut sections = Vec::new();
    for layout in ["wide", "narrow"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Od osam cifara bi jedan poziv trajao više od desetinke.
                if name == "brute_force" && layout == "wide" && n > 6 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, black_box(solve), layout, n);
                println!("{layout:<6} n={n:>3}  {name:<12} {ns:>13.1} ns");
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
