//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0345_reverse_vowels_of_a_string --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 300.000). Rasporedi:
//! - `text`: slova i razmaci otprilike kao u engleskom, oko 30 %
//!   samoglasnika, bez pravila gde su;
//! - `rare`: jedan samoglasnik na oko 200 znakova;
//! - `all`: samo samoglasnici.
//!
//! Pravljenje i kopiranje tekstova je van merenja, a oslobađanje
//! rezultata u njemu,
//! jednako za sva rešenja.

use leetcode_0345_reverse_vowels_of_a_string::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 300_000];
const ROUNDS: usize = 15;
const TEXT: &[u8] = b"etaoinshrdlucmfwypvbgk eee ";

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugi tekst.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (200_000 / n).clamp(1, 2_000);
    let texts: Vec<String> = (0..batch)
        .map(|_| {
            let letter = |_| match layout {
                "text" => TEXT[below(TEXT.len())],
                "rare" if below(200) > 0 => b'n',
                _ => b"aeiouAEIOU"[below(10)],
            };
            (0..n).map(letter).map(char::from).collect()
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                // Ukupno oko 200.000 znakova: previše da procesor upamti
                // gde su samoglasnici, iako se isti tekstovi ponavljaju.
                let inputs = texts.clone();
                let start = Instant::now();
                for s in inputs {
                    black_box(solve(black_box(s)));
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
    for layout in ["text", "rare", "all"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>7}  {name:<13} {ns:>12.1} ns");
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
