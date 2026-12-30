//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0370_range_addition --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Oblici:
//! - `many`: naredbi je n / 10, a krajevi opsega su slučajni;
//! - `few`: tri naredbe, slučajni krajevi;
//! - `short`: naredbi je n / 10, a opseg ima najviše osam mesta.
//!
//! `skip_zeros` nije rešenje sa stranice: niz razlika koji pri sabiranju
//! preskače po 16 mesta odjednom kad na njima nema nijedne promene.

use leetcode_0370_range_addition::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

type Input = (i32, Vec<Vec<i32>>);

fn skip_zeros(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {
    let mut values = vec![0; length as usize];
    for update in &updates {
        values[update[0] as usize] += update[2];
        if let Some(after) = values.get_mut(update[1] as usize + 1) {
            *after -= update[2];
        }
    }
    let mut sum = 0;
    let mut chunks = values.chunks_exact_mut(16);
    for chunk in &mut chunks {
        if chunk.iter().fold(0, |all, x| all | x) == 0 {
            chunk.fill(sum);
            continue;
        }
        for value in chunk {
            sum += *value;
            *value = sum;
        }
    }
    for value in chunks.into_remainder() {
        sum += *value;
        *value = sum;
    }
    values
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Input {
    let k = if layout == "few" { 3 } else { n / 10 };
    let updates = (0..k)
        .map(|_| {
            let a = random.below(n);
            let b = match layout {
                "short" => (a + random.below(8)).min(n - 1),
                _ => random.below(n),
            };
            let amount = random.below(2001) as i32 - 1000;
            vec![a.min(b) as i32, a.max(b) as i32, amount]
        })
        .collect();
    (n as i32, updates)
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik naredbi, pa
/// se kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solution, inputs: &[Input]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for (length, updates) in batch {
                    black_box(solve(black_box(length), black_box(updates)));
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
    for layout in ["many", "few", "short"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačije naredbe.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 512.min(1 + 200_000 / n);
            let inputs: Vec<Input> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [("skip_zeros", skip_zeros as Solution)];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                // Doslovno izvršavanje je ovde 10.000 · 33.000 upisa.
                let slow = name == "brute_force" && layout == "many" && n == 100_000;
                let ns = measure(solve, if slow { &inputs[..1] } else { &inputs });
                println!("{layout:<6} n={n:>7}  {name:<17} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
