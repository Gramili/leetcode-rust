//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0451_sort_characters_by_frequency --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 500.000). Ulazi:
//! - `mixed`: sva 62 znaka, neki češći (manji od dva slučajna broja);
//! - `few`: samo četiri različita znaka, u svakom tekstu druga;
//! - `one`: ceo tekst je jedan isti znak.

use leetcode_0451_sort_characters_by_frequency::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 500_000];
const ROUNDS: usize = 9;
const LETTERS: &[u8; 62] = b"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> String {
    let kinds = match layout {
        "mixed" => 62,
        "few" => 4,
        _ => 1,
    };
    let first = random.below(63 - kinds);
    (0..n)
        .map(|_| char::from(LETTERS[first + random.below(kinds).min(random.below(kinds))]))
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji tekst;
/// njegovo pravljenje se ne meri, a oslobađanje odgovora se meri.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (50_000 / n).clamp(2, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for text in batch {
                    black_box(solve(black_box(text)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["mixed", "few", "one"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>7}  {name:<12} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
