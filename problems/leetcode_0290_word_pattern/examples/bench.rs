//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0290_word_pattern --example bench`
//!
//! n je broj slova u obrascu, a isto toliko je i reči (zadatak dozvoljava do
//! 300). Tekst uvek prati obrazac, pa nijedno rešenje ne staje ranije.
//! - `letters`: slučajna slova, reči od 1 do 9 slova;
//! - `few`: samo tri različita slova;
//! - `alike`: prvih 26 slova su sva različita, a reči su iste dužine i
//!   razlikuju se tek na kraju. To je najgore za traženje zauzete reči.

use leetcode_0290_word_pattern::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 26, 30, 100, 300];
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

fn input(layout: &str, n: usize, random: &mut Random) -> (String, String) {
    let mut order: Vec<usize> = (0..26).collect();
    for i in (1..26).rev() {
        order.swap(i, random.below(i + 1));
    }
    let words: Vec<String> = (0..26)
        .map(|k| {
            let last = char::from(b'a' + k as u8);
            let length = if layout == "alike" {
                8
            } else {
                random.below(9)
            };
            let letter = |_| match layout {
                "alike" => 'x',
                _ => char::from(b'a' + random.below(26) as u8),
            };
            (0..length).map(letter).chain([last]).collect()
        })
        .collect();
    let places: Vec<usize> = (0..n)
        .map(|i| match layout {
            "few" => random.below(3),
            "alike" if i < 26 => order[i],
            _ => random.below(26),
        })
        .collect();
    let pattern = places.iter().map(|&k| char::from(b'a' + k as u8)).collect();
    // slovo k znači reč order[k], da reč ne bi zavisila od slova
    let text: Vec<&str> = places.iter().map(|&k| words[order[k]].as_str()).collect();
    (pattern, text.join(" "))
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri, a
/// oslobađanje dva teksta se meri, jer ih rešenje dobija u vlasništvo.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačiji ulaz, zbog grananja.
    let batch = (30_000 / n).clamp(100, 1_000);
    let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let copies = inputs.clone();
                let start = Instant::now();
                for (pattern, s) in copies {
                    assert!(solve(black_box(pattern), black_box(s)));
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
    for layout in ["letters", "few", "alike"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>4}  {name:<13} {ns:>10.1} ns");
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
