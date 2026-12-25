//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0318_maximum_product_of_word_lengths --example bench`
//!
//! n je broj reči (zadatak dozvoljava do 1000). Rasporedi: `random` su reči
//! od 1 do 10 nasumičnih slova; `shared` iste takve, ali svaka ima i slovo e,
//! pa nijedan par ne vredi i ništa ne može da se preskoči; `long` su reči od
//! 1000 slova, svaka iz prve ili iz druge polovine azbuke.

use leetcode_0318_maximum_product_of_word_lengths::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 3] = [10, 100, 1_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije reči.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = if layout == "long" { 1 } else { 2_000 / n };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let mut word = || -> String {
                    if layout == "long" {
                        let half = 13 * below(2);
                        return (0..1_000)
                            .map(|_| char::from(b'a' + (half + below(13)) as u8))
                            .collect();
                    }
                    let len = 1 + below(10);
                    let shared = if layout == "shared" { below(len) } else { len };
                    (0..len)
                        .map(|i| if i == shared { 4 } else { below(26) })
                        .map(|k| char::from(b'a' + k as u8))
                        .collect()
                };
                let inputs: Vec<Vec<String>> = (0..batch)
                    .map(|_| (0..n).map(|_| word()).collect())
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
    for layout in ["random", "shared", "long"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Par dugih reči bez zajedničkog slova je milion poređenja.
                if name == "letter_pairs" && layout == "long" && n > 10 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<14} {ns:>13.1} ns");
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
