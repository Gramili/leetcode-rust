//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0397_integer_replacement --example bench`
//!
//! n je gornja granica; svaki poziv dobija drugačiji broj.
//! - `any`: slučajan broj, najviše 10 % manji od n;
//! - `zeros`: jedna do tri cifre na početku, a ostalo su nule, u binarnom
//!   zapisu. Tu izbora skoro nema, pa rekurzija nema šta da ponavlja.
//!
//! Još dva načina nisu rešenja sa stranice: `one_by_one` je `greedy` koji
//! polovi jednom po krugu, a `two_values` je u `lib.rs`.

use leetcode_0397_integer_replacement::{SOLUTIONS, Solution, two_values};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [10, 100, 1_000, 10_000, 100_000, 10_000_000, i32::MAX];
const ROUNDS: usize = 11;

fn one_by_one(n: i32) -> i32 {
    let mut n = n as u32;
    let mut steps = 0;
    while n != 1 {
        if n & 1 == 0 {
            n /= 2;
        } else if n & 3 == 1 || n == 3 {
            n -= 1;
        } else {
            n += 1;
        }
        steps += 1;
    }
    steps
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, layout: &str, n: i32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let mut batch = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let inputs: Vec<i32> = (0..batch)
            .map(|_| {
                if layout == "any" {
                    return n - below(n / 10 + 1);
                }
                let start = 1 + below(7);
                start << (n.ilog2() - start.ilog2())
            })
            .collect();
        let start = Instant::now();
        for &n in &inputs {
            black_box(solve(black_box(n)));
        }
        let spent = start.elapsed();
        // Serija se prvo povećava, dok ne traje bar 4 ms.
        if spent < Duration::from_millis(4) {
            batch *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / batch as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["any", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("one_by_one", one_by_one as Solution),
                ("two_values", two_values as Solution),
            ]) {
                assert_eq!(solve(n), two_values(n), "{name}");
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>10}  {name:<14} {ns:>13.1} ns");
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
