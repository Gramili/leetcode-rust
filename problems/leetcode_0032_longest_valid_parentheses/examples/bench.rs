//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0032_longest_valid_parentheses --example bench`
//!
//! Tri rasporeda ulaza:
//! - `random`: svaki znak je nasumičan, pa su ispravni delovi kratki;
//! - `valid`: ceo tekst je ispravan, sa nasumičnim rasporedom;
//! - `open`: tri petine znakova su otvorene, pa mnoge ostaju bez para.

use leetcode_0032_longest_valid_parentheses::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000];
const ROUNDS: usize = 15;

/// `seed` je različit za svaki tekst. Kad bi se merio stalno isti, procesor
/// bi kraće naučio napamet i grananja ne bi koštala ništa.
fn input(layout: &str, n: usize, seed: u64) -> String {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut chance = move |percent: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % 100 < percent
    };
    let mut depth = 0;
    (0..n)
        .map(|i| {
            let open = match layout {
                "random" => chance(50),
                "open" => chance(60),
                // Sme da se otvori samo ako ima mesta da se sve zatvori.
                _ => depth == 0 || (depth < n - i && chance(50)),
            };
            if layout == "valid" {
                depth = if open { depth + 1 } else { depth - 1 };
            }
            if open { '(' } else { ')' }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne
/// meri, a oslobađanje teksta da. Meri se prolaz kroz mnogo tekstova odjednom, jer bi samo
/// čitanje sata trajalo duže od jednog kratkog poziva.
fn measure(solve: Solver, inputs: &[String]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for s in batch {
                    black_box(solve(black_box(s)));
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

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "valid", "open"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Ukupno oko 100.000 znakova, a najmanje tri teksta.
            let count = (100_000 / n).clamp(3, 2_000) as u64;
            let inputs: Vec<_> = (0..count).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
