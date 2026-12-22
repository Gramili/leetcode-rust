//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0132_palindrome_partitioning_2 --example bench`
//!
//! Na osi je dužina teksta; zadatak dozvoljava do 2.000 slova. Tri rasporeda:
//! - `letters`: nasumična od 26 slova, palindromi su skoro samo slova;
//! - `two`: nasumična od dva slova, mnogo kratkih palindroma;
//! - `same`: sva slova ista, svaki deo je palindrom.

use leetcode_0132_palindrome_partitioning_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [5, 10, 15, 20, 100, 300, 1_000, 2_000];
const ROUNDS: usize = 15;

/// `count` različitih tekstova u traženom rasporedu.
fn inputs(layout: &str, n: usize, count: usize) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    let letters = match layout {
        "letters" => 26,
        "two" => 2,
        _ => 1,
    };
    (0..count)
        .map(|_| {
            (0..n)
                .map(|_| (b'a' + next(letters) as u8) as char)
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri, a
/// njegovo oslobađanje je deo rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let inputs = inputs(layout, n, (20_000 / n).clamp(4, 400));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(10) {
                let batch = inputs.clone();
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
    for layout in ["letters", "two", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Bez pamćenja se isti ostaci rešavaju iznova: za 20 istih
                // slova je to već pola miliona poziva.
                if name == "recursion" && n > 20 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>5}  {name:<14} {ns:>13.1} ns");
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
