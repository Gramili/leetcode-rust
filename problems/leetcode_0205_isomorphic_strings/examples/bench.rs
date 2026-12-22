//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0205_isomorphic_strings --example bench`
//!
//! Reči su uvek izomorfne, pa nijedno rešenje ne može da stane ranije.
//! Tri rasporeda ulaza, gde je n broj znakova:
//! - `letters`: nasumična slova iz engleske azbuke;
//! - `printable`: nasumični vidljivi znakovi, kojih ima 95;
//! - `same`: jedno isto slovo n puta.

use leetcode_0205_isomorphic_strings::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [10, 30, 100, 300, 1_000, 3_000, 10_000, 50_000];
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

/// Slučajna reč, i ista reč posle slučajne zamene slova.
fn input(layout: &str, n: usize, random: &mut Random) -> (String, String) {
    let (base, range) = match layout {
        "letters" => (b'a', 26),
        "printable" => (b' ', 95),
        _ => (b'a', 1),
    };
    let mut swapped: Vec<u8> = (base..base + range as u8).collect();
    for i in (1..range).rev() {
        swapped.swap(i, random.below(i + 1));
    }
    (0..n)
        .map(|_| {
            let k = random.below(range);
            (char::from(base + k as u8), char::from(swapped[k]))
        })
        .unzip()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri, a
/// oslobađanje dve reči se meri, jer ih rešenje dobija u vlasništvo.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije reči, da procesor ne bi naučio
    // napamet gde se pojavljuje novo slovo.
    let batch = 256.min(1 + 20_000 / n);
    let words: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch = words.clone();
                calls += batch.len() as u32;
                let start = Instant::now();
                for (s, t) in batch {
                    black_box(solve(black_box(s), black_box(t)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["letters", "printable", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Kvadratno rešenje bi za najveće n trajalo predugo.
                if name == "all_pairs" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>6}  {name:<10} {ns:>13.1} ns");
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
