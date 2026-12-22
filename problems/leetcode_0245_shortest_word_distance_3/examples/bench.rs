//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0245_shortest_word_distance_3 --example bench`
//!
//! n je broj reči u spisku (zadatak dozvoljava do 100.000). Rasporedi:
//! - `different`: dve različite reči, svaka na oko jednoj dvadesetini mesta;
//! - `same`: ista reč dvaput, na oko jednoj desetini mesta;
//! - `rare`: ista reč dvaput, a u spisku je na samo dva mesta.
//!
//! `hits_list` nije rešenje sa stranice: to je `last_hit` koji prvo skupi
//! sve pogotke u niz, pa poredi susedne kroz `windows(2)`.

use leetcode_0245_shortest_word_distance_3::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn hits_list(words_dict: Vec<String>, word1: String, word2: String) -> i32 {
    let same = word1 == word2;
    let hits: Vec<(usize, bool)> = words_dict
        .iter()
        .enumerate()
        .filter(|(_, word)| **word == word1 || **word == word2)
        .map(|(i, word)| (i, *word == word1))
        .collect();
    let pairs = hits.windows(2).filter(|w| same || w[0].1 != w[1].1);
    pairs.map(|w| w[1].0 - w[0].0).min().unwrap() as i32
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    /// Reč od 3 do 10 slova.
    fn word(&mut self) -> String {
        (0..3 + self.below(8))
            .map(|_| char::from(b'a' + self.below(26) as u8))
            .collect()
    }

    fn input(&mut self, layout: &str, n: usize) -> (Vec<String>, String, String) {
        let (a, mut b) = (self.word(), self.word());
        while a == b {
            b = self.word();
        }
        if layout != "different" {
            b = a.clone();
        }
        let mut words: Vec<String> = (0..n)
            .map(|_| match (layout, self.below(20)) {
                ("different" | "same", 0) => a.clone(),
                ("different" | "same", 1) => b.clone(),
                _ => self.word(),
            })
            .collect();
        let at = self.below(n);
        words[at] = a.clone();
        words[(at + 1 + self.below(n - 1)) % n] = b.clone();
        (words, a, b)
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji spisak.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (100_000 / n).clamp(1, 300);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls, mut tries) = (Duration::ZERO, 0, 0);
            while spent < Duration::from_millis(3) && tries < 25 {
                tries += 1;
                let inputs: Vec<_> = (0..batch).map(|_| random.input(layout, n)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (words, a, b) in inputs {
                        black_box(solve(black_box(words), a, b));
                    }
                    start.elapsed()
                });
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
    for layout in ["different", "same", "rare"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("hits_list", hits_list as Solution)])
            {
                // Pojava ima srazmerno n, pa je ovde posla srazmerno n².
                if name == "brute_force" && layout != "rare" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<9} n={n:>6}  {name:<11} {ns:>13.1} ns");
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
