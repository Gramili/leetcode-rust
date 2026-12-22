//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0244_shortest_word_distance_2 --example bench`
//!
//! n je broj reči u spisku (zadatak dozvoljava do 30.000). Tri rasporeda
//! mere jedan upit nad gotovom strukturom, a četvrti njeno pravljenje:
//! - `balanced`: obe reči su česte, svaka na oko trećini mesta;
//! - `skewed`: jedna je na polovini mesta, a druga na samo tri;
//! - `rare`: obe su na po tri mesta;
//! - `build`: `new` nad spiskom u kom se svaka reč javlja oko pet puta.
//!
//! `by_ratio` nije rešenje sa stranice: za svaki upit bira `two_pointers`
//! kad su spiskovi sličnih dužina, a `galloping` kad je jedan bar triput
//! duži.

use leetcode_0244_shortest_word_distance_2::{binary_search, galloping, scan, two_pointers};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 3_000, 10_000, 30_000];
const ROUNDS: usize = 15;
const NAMES: [&str; 5] = [
    "scan",
    "two_pointers",
    "binary_search",
    "galloping",
    "by_ratio",
];

mod by_ratio {
    use super::HashMap;

    pub struct WordDistance {
        places: HashMap<String, Vec<i32>>,
    }

    impl WordDistance {
        pub fn new(words_dict: Vec<String>) -> Self {
            let mut places: HashMap<String, Vec<i32>> = HashMap::new();
            for (i, word) in words_dict.into_iter().enumerate() {
                places.entry(word).or_default().push(i as i32);
            }
            WordDistance { places }
        }

        pub fn shortest(&self, word1: String, word2: String) -> i32 {
            let (a, b) = (&self.places[&word1], &self.places[&word2]);
            let (short, long) = if a.len() <= b.len() { (a, b) } else { (b, a) };
            if long.len() < 3 * short.len() {
                return walk(a, b);
            }
            jump(short, long)
        }
    }

    fn walk(a: &[i32], b: &[i32]) -> i32 {
        let (mut i, mut j) = (0, 0);
        let mut best = i32::MAX;
        while i < a.len() && j < b.len() {
            best = best.min((a[i] - b[j]).abs());
            if a[i] < b[j] {
                i += 1;
            } else {
                j += 1;
            }
        }
        best
    }

    fn jump(short: &[i32], long: &[i32]) -> i32 {
        let mut best = i32::MAX;
        let mut at = 0;
        for &place in short {
            let rest = &long[at..];
            let mut jump = 1;
            while jump <= rest.len() && rest[jump - 1] < place {
                jump *= 2;
            }
            let (low, high) = (jump / 2, (jump - 1).min(rest.len()));
            at += low + rest[low..high].partition_point(|&p| p < place);
            if at > 0 {
                best = best.min(place - long[at - 1]);
            }
            if at == long.len() {
                break;
            }
            best = best.min(long[at] - place);
        }
        best
    }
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
}

/// Spisak i jedan upit nad njim.
fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<String>, String, String) {
    let (a, b) = ("prva".to_string(), "druga".to_string());
    if layout == "build" {
        let known: Vec<String> = (0..n / 5).map(|_| random.word()).collect();
        let words = (0..n).map(|_| known[random.below(known.len())].clone());
        return (words.collect(), a, b);
    }
    let mut words: Vec<String> = (0..n)
        .map(|_| match (layout, random.below(6)) {
            ("balanced", 0 | 1) | ("skewed", 0..=2) => a.clone(),
            ("balanced", 2 | 3) => b.clone(),
            _ => random.word(),
        })
        .collect();
    // tri mesta za ređu reč (ili za obe), svako u svojoj trećini
    for third in 0..3 {
        let from = third * n / 3;
        let at = random.below(n / 3 - 1);
        words[from + at] = b.clone();
        if layout == "rare" || n == 10 {
            words[from + at + 1] = a.clone();
        }
    }
    (words, a, b)
}

/// Medijana po upitu, ili po pravljenju, u nanosekundama.
macro_rules! measure {
    ($module:ident, $layout:expr, $n:expr) => {{
        let (layout, n) = ($layout, $n);
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        // više različitih struktura naizmenično: isti upit nad istom bi
        // procesor naučio napamet
        let many = (60_000 / n).clamp(4, 200);
        let mut samples: Vec<f64> = (0..ROUNDS)
            .map(|_| {
                let inputs: Vec<_> = (0..many).map(|_| input(layout, n, &mut random)).collect();
                let (mut spent, mut calls) = (Duration::ZERO, 0);
                if layout == "build" {
                    let words: Vec<_> = inputs.into_iter().map(|(w, _, _)| w).collect();
                    let start = Instant::now();
                    // i oslobađanje strukture ulazi u cenu
                    for words in words {
                        black_box($module::WordDistance::new(black_box(words)));
                    }
                    return start.elapsed().as_nanos() as f64 / many as f64;
                }
                let ready: Vec<_> = inputs
                    .into_iter()
                    .map(|(w, a, b)| ($module::WordDistance::new(w), a, b))
                    .collect();
                while spent < Duration::from_millis(3) {
                    let asks: Vec<_> = ready
                        .iter()
                        .map(|(s, a, b)| (s, a.clone(), b.clone()))
                        .collect();
                    let start = Instant::now();
                    for (structure, a, b) in asks {
                        black_box(structure.shortest(black_box(a), black_box(b)));
                    }
                    spent += start.elapsed();
                    calls += many;
                }
                spent.as_nanos() as f64 / calls as f64
            })
            .collect();
        samples.sort_by(f64::total_cmp);
        samples[ROUNDS / 2]
    }};
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["balanced", "skewed", "rare", "build"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for name in NAMES {
                let ns = match name {
                    "scan" => measure!(scan, layout, n),
                    "two_pointers" => measure!(two_pointers, layout, n),
                    "binary_search" => measure!(binary_search, layout, n),
                    "galloping" => measure!(galloping, layout, n),
                    _ => measure!(by_ratio, layout, n),
                };
                println!("{layout:<8} n={n:>6}  {name:<13} {ns:>13.1} ns");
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
