//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0030_concatenation_substring --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina teksta, a svaka reč ima 5 slova:
//! - `known`: tekst je sastavljen od traženih reči, nasumičnim redom;
//! - `random`: nasumična slova, pa se tražene reči skoro nikad ne pojave;
//! - `same`: sva slova su ista, pa je skoro svako mesto pogodak.

use leetcode_0030_concatenation_substring::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 300, 1_000, 3_000, 10_000];
const SIZE: usize = 5;
const ROUNDS: usize = 15;

/// Reči ima toliko da zauzmu desetinu teksta; različitih je najviše deset.
fn input(layout: &str, n: usize) -> (String, Vec<String>) {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 33) % limit as u64) as usize
    };
    let mut letters = |len: usize| -> String {
        (0..len)
            .map(|_| char::from(b'a' + next(26) as u8))
            .collect()
    };
    let count = n / (10 * SIZE);
    if layout == "same" {
        return ("a".repeat(n), vec!["a".repeat(SIZE); count]);
    }
    let distinct: Vec<String> = (0..10).map(|_| letters(SIZE)).collect();
    let words: Vec<String> = (0..count).map(|i| distinct[i % 10].clone()).collect();
    let text = if layout == "random" {
        letters(n)
    } else {
        (0..n / SIZE).map(|_| words[next(count)].as_str()).collect()
    };
    (text, words)
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje teksta i reči je deo svakog rešenja.
fn measure(solve: Solver, text: &str, words: &[String]) -> f64 {
    let size = (20_000 / text.len()).clamp(1, 256);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size)
                    .map(|_| (text.to_string(), words.to_vec()))
                    .collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (s, owned) in batch {
                    results.push(solve(black_box(s), black_box(owned)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["known", "random", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let (text, words) = input(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &text, &words);
                println!("{layout:<7} n={n:>6}  {name:<16} {ns:>12.1} ns");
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
