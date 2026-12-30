//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0495_teemo_attacking --example bench`
//!
//! Na osi je broj napada, do 10.000, koliko zadatak dozvoljava. Trajanje
//! je uvek 100. Rasporedi: `mixed` ima razmake od 0 do 199, pa se otprilike
//! svaki drugi napad preklapa, `apart` od 101 do 200, a `dense` od 0 do 99.

use leetcode_0495_teemo_attacking::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [1, 10, 100, 1_000, 10_000];
const ROUNDS: usize = 11;
const DURATION: i32 = 100;
const EXTRA: [(&str, Solution); 0] = [];

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) % limit
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    let (low, count) = match layout {
        "mixed" => (0, 200),
        "apart" => (101, 100),
        _ => (0, 100),
    };
    let mut now = 0;
    (0..n)
        .map(|_| {
            now += low + random.below(count) as i32;
            now
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize, batch: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for given in inputs {
                    black_box(solve(black_box(given), black_box(DURATION)));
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
    for layout in ["mixed", "apart", "dense"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                // Sat je spor, pa krug brzih rešenja ima mnogo poziva.
                let work = if name == "mark_seconds" {
                    10_000
                } else {
                    1_000_000
                };
                let ns = measure(solve, layout, n, (work / n).clamp(1, 1_000));
                println!("{layout:<8} n={n:>8}  {name:<16} {ns:>13.1} ns");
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
