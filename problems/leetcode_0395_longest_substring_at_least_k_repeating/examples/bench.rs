//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0395_longest_substring_at_least_k_repeating --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 10.000). Rasporedi:
//! - `mixed`: slučajna slova, a k je njihov prosečan broj, pa je nekih
//!   dovoljno a nekih ne;
//! - `small_k`: slučajna slova i k = 2; za prozor najgore, jer proba svaki
//!   broj vrsta, a levi kraj se stalno pomera;
//! - `ladder`: svako deljenje odbaci jednu vrstu i ostavi skoro ceo tekst,
//!   najgori slučaj za deljenje; koje je slovo koje i strana su slučajni;
//! - `none`: svako slovo se javi jednako često, a k je za jedan veće. Odgovor
//!   je 0, pa gruba sila nikad ne sme ranije da stane.

use leetcode_0395_longest_substring_at_least_k_repeating::{SOLUTIONS, Solution, ladder};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const LAYOUTS: [&str; 4] = ["mixed", "small_k", "ladder", "none"];
const ROUNDS: usize = 11;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 11) % limit as u64) as usize
    }
    fn shuffle(&mut self, bytes: &mut [u8]) {
        for i in (1..bytes.len()).rev() {
            bytes.swap(i, self.below(i + 1));
        }
    }
}

fn input(layout: &str, n: usize, random: &mut Random) -> (String, i32) {
    // Na kratkom tekstu manje vrsta, da se svaka ponovi.
    let kinds = 26.min(n / 3);
    let (bytes, k) = match layout {
        "ladder" => {
            let mut bytes = ladder(n, kinds as u8).into_bytes();
            if random.below(2) == 0 {
                bytes.reverse();
            }
            let mut names: Vec<u8> = (b'a'..=b'z').collect();
            random.shuffle(&mut names);
            for byte in &mut bytes {
                *byte = names[usize::from(*byte - b'a')];
            }
            (bytes, 2)
        }
        "none" => {
            let mut bytes: Vec<u8> = (0..n).map(|i| b'a' + (i % kinds) as u8).collect();
            random.shuffle(&mut bytes);
            (bytes, n.div_ceil(kinds) + 1)
        }
        _ => {
            let letter = |_| b'a' + random.below(kinds) as u8;
            let k = if layout == "mixed" { n / kinds } else { 2 };
            ((0..n).map(letter).collect::<Vec<u8>>(), k)
        }
    };
    (String::from_utf8(bytes).expect("mala slova"), k as i32)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji
/// tekst, da procesor ne nauči grananja napamet.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let size = if slow { 1 } else { (100_000 / n).min(1_000) };
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                let start = Instant::now();
                for (s, k) in batch {
                    black_box(solve(black_box(s), black_box(k)));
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
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n, name == "brute_force" && n > 1_000);
                println!("{layout:<8} n={n:>6}  {name:<17} {ns:>13.1} ns");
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
