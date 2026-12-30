//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0376_wiggle_subsequence --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 1.000; 10.000 je preko toga).
//! - `random`: slučajni brojevi od 0 do 1.000, smer se stalno menja;
//! - `flat`: slučajni od 0 do 2, pa je trećina suseda jednaka;
//! - `slopes`: duge padine, smer se menja otprilike na svakih 50 mesta.
//!
//! `with_match` nije rešenje sa stranice: to su ista dva broja, ali sa
//! `match` po poređenju, što prevodilac pretvori u grananje.

use leetcode_0376_wiggle_subsequence::{SOLUTIONS, Solution};
use std::cmp::Ordering;
use std::hint::black_box;
use std::time::{Duration, Instant};

fn with_match(nums: Vec<i32>) -> i32 {
    let (mut up, mut down) = (1, 1);
    for pair in nums.windows(2) {
        match pair[1].cmp(&pair[0]) {
            Ordering::Greater => up = down + 1,
            Ordering::Less => down = up + 1,
            Ordering::Equal => {}
        }
    }
    up.max(down)
}

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize, batch: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut samples: Vec<f64> = (0..11)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| match layout {
                        "random" => (0..n).map(|_| below(1_001) as i32).collect(),
                        "flat" => (0..n).map(|_| below(3) as i32).collect(),
                        _ => {
                            let (mut x, mut step) = (500, 1);
                            (0..n)
                                .map(|_| {
                                    if below(50) == 0 {
                                        step = -step;
                                    }
                                    x += step;
                                    x
                                })
                                .collect()
                        }
                    })
                    .collect();
                let mut answers = Vec::with_capacity(batch);
                let start = Instant::now();
                for nums in inputs {
                    answers.push(solve(black_box(nums)));
                }
                spent += start.elapsed();
                calls += batch;
                black_box(answers);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "flat", "slopes"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("with_match", with_match as _)])
            {
                // Tabela za 10.000 brojeva traje više od desetinke sekunde.
                let steps = if name == "two_tables" { n * n } else { n };
                let ns = measure(solve, layout, n, (100_000 / steps).clamp(1, 1_000));
                println!("{layout:<7} n={n:>6}  {name:<15} {ns:>12.1} ns");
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
