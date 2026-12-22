//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0014_longest_common_prefix --example bench`
//!
//! Tri rasporeda ulaza, gde je n broj reči, a svaka ima 200 slova:
//! - `same`: sve reči su jednake, pa se mora pročitati svako slovo;
//! - `late`: jednake su sve osim poslednje, koja se razlikuje od početka;
//! - `random`: zajednička su samo prva tri slova, ostala su nasumična.

use leetcode_0014_longest_common_prefix::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [2, 10, 30, 100, 200, 1_000];
const LENGTH: usize = 200;
const ROUNDS: usize = 15;

fn words(layout: &str, n: usize) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut random_word = |start: &str, len: usize| -> String {
        let rest = (start.len()..len).map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            char::from(b'a' + (state % 26) as u8)
        });
        start.chars().chain(rest).collect()
    };
    if layout == "random" {
        return (0..n).map(|_| random_word("pre", LENGTH)).collect();
    }
    let mut out = vec![random_word("m", LENGTH); n];
    if layout == "late" {
        out[n - 1] = random_word("z", LENGTH);
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje ulaznih reči je deo svakog rešenja.
fn measure(solve: Solver, input: &[String]) -> f64 {
    let size = (4_000 / input.len()).clamp(1, 256);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| input.to_vec()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for owned in batch {
                    results.push(solve(black_box(owned)));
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
    for layout in ["same", "late", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let input = words(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &input);
                println!("{layout:<7} n={n:>5}  {name:<14} {ns:>12.1} ns");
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
