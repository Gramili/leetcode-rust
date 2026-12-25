//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0340_longest_k_distinct --example bench`
//!
//! Na osi je dužina teksta, do 50.000, koliko zadatak dozvoljava. Rasporedi:
//! - `random`: slučajna mala slova, k = 10, pa su ispravni delovi kratki;
//! - `runs`: reči od 1 do 12 istih slova zaredom, k = 10;
//! - `rare`: deset slova izmešano, a jedanaesto u proseku na 500 mesta;
//! - `wide`: slučajan tekst od 90 znakova, k = 50, najveće dozvoljeno.

use leetcode_0340_longest_k_distinct::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 5_000, 10_000, 50_000];
const LAYOUTS: [(&str, i32); 4] = [("random", 10), ("runs", 10), ("rare", 10), ("wide", 50)];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) % limit
    }
}

fn text(layout: &str, n: usize, random: &mut Random) -> String {
    let mut s = String::with_capacity(n);
    while s.len() < n {
        let (first, kinds) = if layout == "wide" {
            (b'!', 90)
        } else {
            (b'a', 26)
        };
        if layout == "rare" {
            let odd = random.below(500) == 0;
            s.push(if odd {
                'z'
            } else {
                char::from(b'a' + random.below(10) as u8)
            });
            continue;
        }
        let letter = char::from(first + random.below(kinds) as u8);
        let times = if layout == "runs" {
            1 + random.below(12) as usize
        } else {
            1
        };
        for _ in 0..times.min(n - s.len()) {
            s.push(letter);
        }
    }
    s
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji
/// tekst, da procesor ne nauči grananja napamet.
fn measure(solve: Solver, layout: &str, k: i32, n: usize) -> f64 {
    let size = (100_000 / n).clamp(4, 1_000);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(5) {
                let batch: Vec<_> = (0..size).map(|_| text(layout, n, &mut random)).collect();
                let start = Instant::now();
                for input in batch {
                    black_box(solve(black_box(input), black_box(k)));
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
    for (layout, k) in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, k, n);
                println!("{layout:<6} n={n:>6}  {name:<13} {ns:>13.1} ns");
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
