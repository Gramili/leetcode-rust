//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0299_bulls_and_cows --example bench`
//!
//! n je broj cifara (zadatak dozvoljava do 1000). Rasporedi: `random` su
//! slučajne cifre; `close` je pokušaj koji promaši svaku desetu cifru;
//! `apart` su brojevi bez ijedne zajedničke cifre (0 do 4 i 5 do 9), što je
//! najgore za precrtavanje.
//!
//! Još dva načina nisu rešenja sa stranice: `count_all` i `sorted`.

use leetcode_0299_bulls_and_cows::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [4, 10, 100, 1_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }
}

/// Bez grananja: broji se svaka cifra, a bikovi se oduzmu na kraju.
fn count_all(secret: String, guess: String) -> String {
    let (mut hidden, mut tried) = ([0_u32; 10], [0_u32; 10]);
    let mut bulls = 0;
    for (a, b) in secret.bytes().zip(guess.bytes()) {
        bulls += u32::from(a == b);
        hidden[usize::from(a - b'0')] += 1;
        tried[usize::from(b - b'0')] += 1;
    }
    let pairs: u32 = hidden.iter().zip(&tried).map(|(a, b)| a.min(b)).sum();
    format!("{bulls}A{}B", pairs - bulls)
}

/// Oba broja se urede, pa se zajedničke cifre nađu dvama pokazivačima.
fn sorted(secret: String, guess: String) -> String {
    let (mut a, mut b) = (secret.into_bytes(), guess.into_bytes());
    let bulls = a.iter().zip(&b).filter(|(a, b)| a == b).count();
    a.sort_unstable();
    b.sort_unstable();
    let (mut i, mut j, mut pairs) = (0, 0, 0);
    while i < a.len() && j < b.len() {
        match a[i].cmp(&b[j]) {
            std::cmp::Ordering::Less => i += 1,
            std::cmp::Ordering::Greater => j += 1,
            std::cmp::Ordering::Equal => (i, j, pairs) = (i + 1, j + 1, pairs + 1),
        }
    }
    format!("{bulls}A{}B", pairs - bulls)
}

fn input(layout: &str, n: usize, random: &mut Random) -> (String, String) {
    let digit = |k: usize| char::from(b'0' + k as u8);
    (0..n)
        .map(|_| {
            let a = random.below(10);
            match layout {
                "random" => (digit(a), digit(random.below(10))),
                "close" if random.below(10) > 0 => (digit(a), digit(a)),
                "close" => (digit(a), digit((a + 1 + random.below(9)) % 10)),
                _ => (digit(a / 2), digit(5 + random.below(5))),
            }
        })
        .unzip()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri, a
/// oslobađanje dva teksta se meri, jer ih rešenje dobija u vlasništvo.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačiji ulaz, zbog grananja.
    let batch = (100_000 / n).clamp(100, 1_000);
    let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let copies = inputs.clone();
                let start = Instant::now();
                for (secret, guess) in copies {
                    black_box(solve(black_box(secret), black_box(guess)));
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
    for layout in ["random", "close", "apart"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let others: [(&str, Solution); 2] = [("count_all", count_all), ("sorted", sorted)];
            for (name, solve) in SOLUTIONS.into_iter().chain(others) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<13} {ns:>11.1} ns");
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
