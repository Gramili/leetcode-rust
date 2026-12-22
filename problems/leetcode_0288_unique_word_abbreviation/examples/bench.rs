//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0288_unique_word_abbreviation --example bench`
//!
//! n je broj reči u rečniku (zadatak dozvoljava do 30.000), a reči imaju od
//! 1 do 20 slučajnih slova. Tri rasporeda mere jedan upit nad gotovom
//! strukturom, a četvrti njeno pravljenje:
//! - `random`: slučajna reč, kakve su i u rečniku;
//! - `known`: reč iz rečnika, pa mora da se uporedi i ceo tekst;
//! - `free`: dužina 20, a takvih reči u rečniku nema;
//! - `build`: `new` i oslobađanje strukture.

use leetcode_0288_unique_word_abbreviation::{groups, one_word, scan, table};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 3_000, 10_000, 30_000];
const ROUNDS: usize = 15;
const NAMES: [&str; 4] = ["scan", "groups", "one_word", "table"];

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    fn word(&mut self, length: usize) -> String {
        (0..length)
            .map(|_| char::from(b'a' + self.below(26) as u8))
            .collect()
    }
}

fn dictionary(layout: &str, n: usize, random: &mut Random) -> Vec<String> {
    let longest = if layout == "free" { 19 } else { 20 };
    (0..n)
        .map(|_| {
            let length = 1 + random.below(longest);
            random.word(length)
        })
        .collect()
}

/// Medijana po upitu, ili po pravljenju, u nanosekundama.
macro_rules! measure {
    ($module:ident, $layout:expr, $n:expr) => {{
        let (layout, n) = ($layout, $n);
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let mut samples: Vec<f64> = if layout == "build" {
            let many = (60_000 / n).clamp(2, 200);
            (0..ROUNDS)
                .map(|_| {
                    let inputs: Vec<_> = (0..many)
                        .map(|_| dictionary(layout, n, &mut random))
                        .collect();
                    let start = Instant::now();
                    // i oslobađanje strukture ulazi u cenu
                    for words in inputs {
                        black_box($module::ValidWordAbbr::new(black_box(words)));
                    }
                    start.elapsed().as_nanos() as f64 / many as f64
                })
                .collect()
        } else {
            let words = dictionary(layout, n, &mut random);
            // mnogo različitih upita: isti bi procesor naučio napamet
            let asks: Vec<String> = (0..if n > 1_000 { 1_000 } else { 5_000 })
                .map(|_| match layout {
                    "known" => words[random.below(n)].clone(),
                    "free" => random.word(20),
                    _ => {
                        let length = 1 + random.below(20);
                        random.word(length)
                    }
                })
                .collect();
            let structure = $module::ValidWordAbbr::new(words);
            (0..ROUNDS)
                .map(|_| {
                    let (mut spent, mut calls) = (Duration::ZERO, 0);
                    while spent < Duration::from_millis(3) {
                        // komadi, da spor prolaz ne bi trajao predugo
                        let part = (3_000_000 / n).clamp(50, asks.len());
                        let from = random.below(asks.len() - part + 1);
                        let part = asks[from..from + part].to_vec();
                        calls += part.len();
                        let start = Instant::now();
                        for word in part {
                            black_box(structure.is_unique(black_box(word)));
                        }
                        spent += start.elapsed();
                    }
                    spent.as_nanos() as f64 / calls as f64
                })
                .collect()
        };
        samples.sort_by(f64::total_cmp);
        samples[ROUNDS / 2]
    }};
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "known", "free", "build"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for name in NAMES {
                let ns = match name {
                    "scan" => measure!(scan, layout, n),
                    "groups" => measure!(groups, layout, n),
                    "one_word" => measure!(one_word, layout, n),
                    _ => measure!(table, layout, n),
                };
                println!("{layout:<6} n={n:>6}  {name:<9} {ns:>13.1} ns");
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
