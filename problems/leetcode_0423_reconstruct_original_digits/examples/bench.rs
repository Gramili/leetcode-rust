//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0423_reconstruct_original_digits --example bench`
//!
//! Na osi je broj cifara u odgovoru; jedna cifra je u proseku četiri slova,
//! pa je 25.000 cifara oko 100.000 slova, koliko zadatak dozvoljava.
//! Rasporedi: `mixed` su slučajne cifre od 0 do 9, a `zeros` samo nule,
//! gde pretraga nikad ne pogreši. Slova su uvek izmešana.

use leetcode_0423_reconstruct_original_digits::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const WORDS: [&str; 10] = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
];
const SIZES: [usize; 7] = [1, 10, 20, 100, 1_000, 10_000, 25_000];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) % limit
    }
}

fn text(layout: &str, n: usize, random: &mut Random) -> String {
    let mut s = Vec::new();
    for _ in 0..n {
        let digit = if layout == "zeros" {
            0
        } else {
            random.below(10) as usize
        };
        s.extend_from_slice(WORDS[digit].as_bytes());
    }
    for i in (1..s.len()).rev() {
        s.swap(i, random.below(i as u64 + 1) as usize);
    }
    String::from_utf8(s).unwrap()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (20_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| text(layout, n, &mut random)).collect();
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
    for layout in ["mixed", "zeros"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Za sto slučajnih cifara pretraga više nije merljiva.
                // Za 25.000 nula rekurzija prepuni stack od 8 MB.
                let limit = if layout == "mixed" { 20 } else { 10_000 };
                if name == "backtracking" && n > limit {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<15} {ns:>13.1} ns");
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
