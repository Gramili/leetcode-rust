//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0411_minimum_unique_word_abbreviation --example bench`
//!
//! n je broj slova u `target` (zadatak dozvoljava do 21). Rasporedi:
//! - `one`: u rečniku je jedna reč iste dužine, od nasumičnih slova;
//! - `random`: reči ima koliko zadatak dozvoljava, 2^(21 - n) ali najviše
//!   1000, a slova su samo a i b, pa se svaka razlikuje na oko pola mesta;
//! - `close`: isto toliko reči, ali se svaka razlikuje na najviše tri mesta,
//!   pa mora da ostane mnogo slova.
//!
//! `nodes` nije vreme: to je broj poziva pretrage sa odsecanjem, prosečno.

use leetcode_0411_minimum_unique_word_abbreviation::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [5, 8, 11, 14, 17, 21];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    fn word(&mut self, n: usize, letters: usize) -> Vec<u8> {
        (0..n).map(|_| b'a' + self.below(letters) as u8).collect()
    }

    fn input(&mut self, layout: &str, n: usize) -> (String, Vec<String>) {
        let letters = if layout == "one" { 26 } else { 2 };
        let target = self.word(n, letters);
        let count = match layout {
            "one" => 1,
            _ => (1 << (21 - n)).min(1_000),
        };
        let mut words = Vec::new();
        while words.len() < count {
            let word = if layout == "close" {
                let mut near = target.clone();
                for _ in 0..3 {
                    near[self.below(n)] = b'a' + self.below(letters) as u8;
                }
                near
            } else {
                self.word(n, letters)
            };
            if word != target {
                words.push(String::from_utf8(word).expect("samo slova"));
            }
        }
        (String::from_utf8(target).expect("samo slova"), words)
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (4_096 >> (n / 2)).max(1);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<_> = (0..batch).map(|_| random.input(layout, n)).collect();
                let start = Instant::now();
                for (target, words) in inputs {
                    black_box(solve(black_box(target), black_box(words)));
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

/// Isti obilazak kao u rešenju, ali broji pozive.
fn nodes(target: &str, words: &[String]) -> usize {
    fn go(kept: u32, mut banned: u32, all: u32, diffs: &[u32], best: &mut u32) -> usize {
        let hidden = all & !kept;
        let length = kept.count_ones() + (hidden & !(hidden << 1)).count_ones();
        if length >= *best {
            return 1;
        }
        let Some(open) = diffs.iter().find(|d| *d & kept == 0) else {
            *best = length;
            return 1;
        };
        let (mut choices, mut count) = (open & !banned, 1);
        while choices != 0 {
            let bit = choices & choices.wrapping_neg();
            count += go(kept | bit, banned, all, diffs, best);
            banned |= bit;
            choices ^= bit;
        }
        count
    }
    let diffs: Vec<u32> = words
        .iter()
        .map(|w| {
            let pairs = w.bytes().zip(target.bytes()).enumerate();
            pairs.fold(0, |d, (i, (a, b))| d | u32::from(a != b) << i)
        })
        .collect();
    let n = target.len();
    go(0, 0, (1 << n) - 1, &diffs, &mut (n as u32))
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["one", "random", "close"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<14} {ns:>14.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            let mut random = Random(0x9E37_79B9_7F4A_7C15);
            let total: usize = (0..200)
                .map(|_| {
                    let (target, words) = random.input(layout, n);
                    nodes(&target, &words)
                })
                .sum();
            println!("{layout:<6} n={n:>3}  poziva pretrage {:>10}", total / 200);
            fields.push(format!("\"nodes\": {}", total / 200));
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
