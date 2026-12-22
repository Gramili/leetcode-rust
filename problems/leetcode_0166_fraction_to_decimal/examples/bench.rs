//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0166_fraction_to_decimal --example bench`
//!
//! `n` je veličina imenioca. Dva rasporeda ulaza:
//! - `prime`: imenilac je prost broj od n naviše čiji period ima n − 1
//!   cifru ili više (7, 17, 19, 23, 29...), pa je zapis najduži mogući;
//! - `random`: slučajan imenilac od n/2 do n, pa period može biti i kratak.
//!
//! Brojilac je slučajan, i svaki poziv dobija drugačiji par.

use leetcode_0166_fraction_to_decimal::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 9_000];
const ROUNDS: usize = 15;

/// Da li je period od 1/p dug p − 1, to jest 10 ima red p − 1 po modulu p.
fn full_period(p: u64) -> bool {
    if p < 3
        || p == 5
        || (2..p)
            .take_while(|k| k * k <= p)
            .any(|k| p.is_multiple_of(k))
    {
        return false;
    }
    let (mut r, mut steps) = (10 % p, 1);
    while r != 1 {
        r = r * 10 % p;
        steps += 1;
    }
    steps == p - 1
}

struct Rng(u64);
impl Rng {
    fn next(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 16) % limit
    }
}

fn inputs(layout: &str, n: usize, count: usize, rng: &mut Rng) -> Vec<(i32, i32)> {
    let n = n as u64;
    let primes: Vec<u64> = (n..).filter(|&p| full_period(p)).take(6).collect();
    (0..count)
        .map(|_| {
            let den = match layout {
                "prime" => primes[rng.next(6) as usize],
                _ => n / 2 + 1 + rng.next(n / 2),
            };
            // Brojilac do milijardu, sa oba znaka.
            let num = rng.next(2_000_000_000) as i64 - 1_000_000_000;
            (num as i32, den as i32)
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (3_000 / n).clamp(4, 300);
    let mut rng = Rng(0x2545_F491_4F6C_DD1D ^ n as u64);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(2) {
                let batch = inputs(layout, n, size, &mut rng);
                let start = Instant::now();
                for &(num, den) in &batch {
                    black_box(solve(black_box(num), black_box(den)));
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
    for layout in ["prime", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
