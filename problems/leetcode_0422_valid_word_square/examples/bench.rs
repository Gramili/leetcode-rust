//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0422_valid_word_square --example bench`
//!
//! n je broj reči (zadatak dozvoljava do 500). Rasporedi:
//! - `full`: ispravan kvadrat n × n;
//! - `stairs`: ispravan, a svaka reč je za slovo kraća od prethodne;
//! - `shape`: pun kvadrat kom su na kraju poslednje reči skinuta dva slova,
//!   pa slovo u redu iznad nema svoj par;
//! - `random`: n reči od n nasumičnih slova.

use leetcode_0422_valid_word_square::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [4, 10, 100, 500];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge reči, a
/// oslobađanje ulaza se meri, jednako za sva rešenja.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (20_000 / (n * n)).max(1);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<String>> = (0..batch)
                    .map(|_| {
                        let mut table: Vec<Vec<u8>> = Vec::with_capacity(n);
                        for r in 0..n {
                            let row = (0..n).map(|c| match table.get(c) {
                                Some(above) if layout != "random" => above[r],
                                _ => b'a' + below(26) as u8,
                            });
                            let row = row.collect();
                            table.push(row);
                        }
                        match layout {
                            "stairs" => (1..n).for_each(|r| table[r].truncate(n - r)),
                            "shape" => table[n - 1].truncate(n - 2),
                            _ => {}
                        }
                        let words = table.into_iter();
                        words.map(|w| String::from_utf8(w).unwrap()).collect()
                    })
                    .collect();
                let start = Instant::now();
                for words in inputs {
                    black_box(solve(black_box(words)));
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
    for layout in ["full", "stairs", "shape", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<13} {ns:>12.1} ns");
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
