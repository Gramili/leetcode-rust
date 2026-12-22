//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0150_evaluate_rpn --example bench`
//!
//! Tri oblika izraza, gde je n broj znakova (zadatak dozvoljava do 10.000):
//! - `random`: posle broja nasumično dolazi broj ili operator;
//! - `left`: operator stoji odmah posle svakog broja, osim prvog;
//! - `right`: prvo svi brojevi, pa svi operatori.

use leetcode_0150_evaluate_rpn::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [3, 11, 101, 1_001, 9_999];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

/// Ispravan izraz od n znakova (n je neparan). Vrednosti se računaju usput,
/// pa operator koji bi izašao iz i32 ili delio nulom zameni + ili -.
fn expression(layout: &str, n: usize, random: &mut Random) -> Vec<String> {
    let numbers = n.div_ceil(2);
    let (mut tokens, mut values, mut pushed) = (Vec::with_capacity(n), Vec::<i64>::new(), 0);
    while tokens.len() < n {
        let number = values.len() < 2
            || pushed < numbers
                && match layout {
                    "random" => random.below(2) == 0,
                    "left" => false,
                    _ => true,
                };
        if number {
            let value = random.below(401) as i64 - 200;
            values.push(value);
            tokens.push(value.to_string());
            pushed += 1;
            continue;
        }
        let right = values.pop().unwrap();
        let left = values.pop().unwrap();
        let fits = |v: i64| v.abs() <= 100_000_000;
        let mut op = b"+-*/"[random.below(4)];
        if (op == b'*' && !fits(left * right)) || (op == b'/' && right == 0) {
            op = b'+';
        }
        if op == b'+' && !fits(left + right) || op == b'-' && !fits(left - right) {
            op = if op == b'+' { b'-' } else { b'+' };
        }
        values.push(match op {
            b'+' => left + right,
            b'-' => left - right,
            b'*' => left * right,
            _ => left / right,
        });
        tokens.push((op as char).to_string());
    }
    tokens
}

/// Medijana po pozivu, u nanosekundama. Pravljenje izraza i oslobađanje
/// njegovih znakova se ne mere: oslobađanje traje duže od računanja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv dobija drugi izraz, da procesor ne nauči grananja napamet.
    let size = (60_000 / n).clamp(1, 256);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 40_000 {
                let batch: Vec<Vec<String>> = (0..size)
                    .map(|_| expression(layout, n, &mut random))
                    .collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for tokens in batch {
                        black_box(solve(black_box(tokens)));
                    }
                    start.elapsed()
                });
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
    for layout in ["random", "left", "right"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>6}  {name:<10} {ns:>12.1} ns");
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
