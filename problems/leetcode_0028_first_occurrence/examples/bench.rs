//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0028_first_occurrence --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina teksta. Reč je uvek na samom kraju:
//! - `repeat`: tekst aaa…ab, a reč je njegova druga polovina;
//! - `random`: nasumična slova, reč ima najviše deset;
//! - `two_letters`: samo slova a i b, reč ima najviše dvadeset.

use leetcode_0028_first_occurrence::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
const ROUNDS: usize = 15;

fn input(layout: &str, n: usize) -> (String, String) {
    if layout == "repeat" {
        let text = "a".repeat(n - 1) + "b";
        let word = text[n / 2..].to_string();
        return (text, word);
    }
    let (letters, longest) = if layout == "random" {
        (26, 10)
    } else {
        (2, 20)
    };
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let text: String = (0..n)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            // Gornji bitovi, jer su kod ovog generatora donji slabiji.
            char::from(b'a' + ((state >> 33) % letters) as u8)
        })
        .collect();
    let word = text[n - longest.min(n / 2)..].to_string();
    (text, word)
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// oslobađanje teksta i reči je deo svakog rešenja.
fn measure(solve: Solver, text: &str, word: &str) -> f64 {
    let size = (100_000 / text.len()).clamp(1, 256);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size)
                    .map(|_| (text.to_string(), word.to_string()))
                    .collect();
                let start = Instant::now();
                for (haystack, needle) in batch {
                    black_box(solve(black_box(haystack), black_box(needle)));
                }
                spent += start.elapsed();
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
    for layout in ["repeat", "random", "two_letters"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let (text, word) = input(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &text, &word);
                println!("{layout:<12} n={n:>6}  {name:<13} {ns:>12.1} ns");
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
