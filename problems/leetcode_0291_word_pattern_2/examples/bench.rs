//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0291_word_pattern_2 --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 20 znakova). Rasporedi:
//! - `built`: obrazac od n / 4 slova, najviše tri različita, a tekst je po
//!   njemu sastavljen od dva znaka; odgovor je uvek da;
//! - `noise`: isti takav obrazac i slučajan tekst od dva znaka;
//! - `same`: n / 2 različitih slova i tekst od jednog ponovljenog znaka.
//!   Odgovor je uvek ne, pa mora da se pregleda sve;
//! - `easy`: n / 2 različitih slova i tekst od 26 slova; prvi pokušaj
//!   skoro uvek uspe.

use leetcode_0291_word_pattern_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [8, 12, 16, 20];
const ROUNDS: usize = 15;
const INPUTS: usize = 256;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (String, String) {
    let letter = |k: usize| char::from(b'a' + k as u8);
    if layout == "same" || layout == "easy" {
        let mut order: Vec<usize> = (0..26).collect();
        for i in (1..26).rev() {
            order.swap(i, random.below(i + 1));
        }
        let pattern = order[..n / 2].iter().map(|&k| letter(k)).collect();
        let one = random.below(26);
        let s = (0..n)
            .map(|_| {
                letter(if layout == "same" {
                    one
                } else {
                    random.below(26)
                })
            })
            .collect();
        return (pattern, s);
    }
    loop {
        let places: Vec<usize> = (0..n / 4).map(|_| random.below(3)).collect();
        let pattern: String = places.iter().map(|&k| letter(k)).collect();
        if layout == "noise" {
            return (pattern, (0..n).map(|_| letter(random.below(2))).collect());
        }
        let words: Vec<String> = (0..3)
            .map(|_| {
                let length = 1 + random.below(n - n / 4);
                (0..length).map(|_| letter(random.below(2))).collect()
            })
            .collect();
        let s: String = places.iter().map(|&k| words[k].as_str()).collect();
        let shared = (0..3).any(|j| (0..j).any(|i| words[i] == words[j]));
        if s.len() == n && !shared {
            return (pattern, s);
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri, a
/// oslobađanje dva teksta se meri, jer ih rešenje dobija u vlasništvo.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let inputs: Vec<_> = (0..INPUTS).map(|_| input(layout, n, &mut random)).collect();
    // Svaki krug prođe kroz sve ulaze; samo gde su svi podjednako teški i
    // jedan poziv traje milisekunde, dovoljno je nekoliko.
    let few = if layout == "same" { 4 } else { INPUTS };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let copies = inputs[..few].to_vec();
                let start = Instant::now();
                for (pattern, s) in copies {
                    black_box(solve(black_box(pattern), black_box(s)));
                }
                spent += start.elapsed();
                calls += few;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["built", "noise", "same", "easy"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<11} {ns:>12.1} ns");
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
