//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0241_different_ways_to_add_parentheses --example bench`
//!
//! n je broj brojeva u izrazu; u 20 znakova staje najviše 10. Svi brojevi su
//! jednocifreni. Rasporedi: `mixed` ima slučajne znakove i brojeve od 0 do
//! 9, `same` ima samo sabiranje, pa svaki deo izraza ima jednu vrednost, a
//! `spread` naizmenično množi i oduzima brojeve od 2 do 9, pa je različitih
//! vrednosti mnogo.
//!
//! `text_memo` nije rešenje sa stranice: to je `split_recursion` sa heš
//! mapom u kojoj je ključ tekst dela.

use leetcode_0241_different_ways_to_add_parentheses::{SOLUTIONS, Solution};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [2, 4, 6, 8, 10];
const ROUNDS: usize = 15;

fn text_memo(expression: String) -> Vec<i32> {
    fn values(text: &str, known: &mut HashMap<String, Vec<i32>>) -> Vec<i32> {
        if let Some(all) = known.get(text) {
            return all.clone();
        }
        let mut all = Vec::new();
        for (i, sign) in text.bytes().enumerate() {
            if sign.is_ascii_digit() {
                continue;
            }
            let lefts = values(&text[..i], known);
            let rights = values(&text[i + 1..], known);
            for &a in &lefts {
                for &b in &rights {
                    all.push(match sign {
                        b'+' => a.wrapping_add(b),
                        b'-' => a.wrapping_sub(b),
                        _ => a.wrapping_mul(b),
                    });
                }
            }
        }
        if all.is_empty() {
            all.push(text.parse().unwrap());
        }
        known.insert(text.to_string(), all.clone());
        all
    }
    values(&expression, &mut HashMap::new())
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji izraz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<String> = (0..100)
                    .map(|_| {
                        let mut text = String::with_capacity(20);
                        for i in 0..n {
                            if i > 0 {
                                text.push(match layout {
                                    "same" => '+',
                                    "spread" => ['*', '-'][i % 2],
                                    _ => ['+', '-', '*'][below(3)],
                                });
                            }
                            let digit = if layout == "spread" {
                                2 + below(8)
                            } else {
                                below(10)
                            };
                            text += &digit.to_string();
                        }
                        text
                    })
                    .collect();
                let start = Instant::now();
                for text in inputs {
                    black_box(solve(black_box(text)));
                }
                spent += start.elapsed();
                calls += 100;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "spread", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("text_memo", text_memo as Solution)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<16} {ns:>11.1} ns");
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
