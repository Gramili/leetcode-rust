//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0443_string_compression --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 2000). Rasporedi:
//! - `distinct`: susedni znakovi su uvek različiti, pa brojeva nema;
//! - `short`: grupe od jednog do četiri znaka, svih dužina podjednako;
//! - `long`: grupe od 10 do 40 znakova, pa svaki broj ima dve cifre.

use leetcode_0443_string_compression::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 30, 100, 500, 2_000];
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

fn text(layout: &str, n: usize, random: &mut Random) -> Vec<char> {
    let mut chars = Vec::with_capacity(n);
    let mut letter = 0;
    while chars.len() < n {
        let run = match layout {
            "distinct" => 1,
            "short" => 1 + random.below(4),
            _ => 10 + random.below(31),
        };
        // Pomeraj od 1 do 25: sledeće slovo je sigurno drugačije.
        letter = (letter + 1 + random.below(25)) % 26;
        let c = char::from(b'a' + letter as u8);
        chars.resize(n.min(chars.len() + run), c);
    }
    chars
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
/// Pravljenje i oslobađanje ulaza se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (40_000 / n).clamp(20, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let mut inputs: Vec<_> = (0..batch).map(|_| text(layout, n, &mut random)).collect();
                let start = Instant::now();
                for chars in &mut inputs {
                    black_box(solve(black_box(chars)));
                }
                spent += start.elapsed();
                calls += batch;
                black_box(inputs);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["distinct", "short", "long"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>5}  {name:<11} {ns:>11.1} ns");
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
