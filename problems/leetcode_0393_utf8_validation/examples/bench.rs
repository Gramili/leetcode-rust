//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0393_utf8_validation --example bench`
//!
//! n je broj bajtova (zadatak dozvoljava do 20.000). Rasporedi: `ascii` su
//! samo znakovi od jednog bajta, `text` ima svaki dvadeseti od dva (kao
//! srpski tekst), `mixed` ima slučajne dužine od 1 do 4, a `broken` je
//! `mixed` sa usamljenim nastavkom na samom početku.
//!
//! Još dva načina nisu rešenja sa stranice: `shift_table` je mašina stanja
//! čiji su prelazi za jedan bajt spakovani u jedan broj, a `from_utf8` je
//! prepisivanje u bajtove i provera iz biblioteke, koja je i stroža.

use leetcode_0393_utf8_validation::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 20_000];
const ROUNDS: usize = 15;

fn shift_table(data: Vec<i32>) -> bool {
    // stanje je 0, 6, 12, 18 ili 24 (greška): za koliko se pomera broj
    const NEXT: [u32; 256] = {
        let mut table = [0; 256];
        let mut byte = 0;
        while byte < 256 {
            let to: [u32; 5] = match (byte as u8).leading_ones() {
                0 => [0, 4, 4, 4, 4],
                1 => [4, 0, 1, 2, 4],
                ones @ 2..=4 => [ones - 1, 4, 4, 4, 4],
                _ => [4; 5],
            };
            let mut state = 0;
            while state < 5 {
                table[byte] |= (to[state] * 6) << (state * 6);
                state += 1;
            }
            byte += 1;
        }
        table
    };
    let mut state = 0;
    for x in data {
        state = NEXT[usize::from(x as u8)] >> (state & 31);
    }
    state & 31 == 0
}

fn from_utf8(data: Vec<i32>) -> bool {
    let bytes: Vec<u8> = data.iter().map(|&x| x as u8).collect();
    std::str::from_utf8(&bytes).is_ok()
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }

    /// Tačno n bajtova pravog teksta; kad znak ne staje, bira se kraći.
    fn data(&mut self, layout: &str, n: usize) -> Vec<i32> {
        let mut text = String::with_capacity(n);
        while text.len() < n {
            let len = match layout {
                "ascii" => 1,
                "text" => 1 + usize::from(self.below(20) == 0),
                _ => 1 + self.below(4),
            };
            let (from, count) = match len.min(n - text.len()) {
                1 => (0x20, 0x5F),
                2 => (0x80, 0x780),
                3 => (0x800, 0xD000),
                _ => (0x1_0000, 0x10_0000),
            };
            text.push(char::from_u32((from + self.below(count)) as u32).unwrap());
        }
        let mut data: Vec<i32> = text.bytes().map(i32::from).collect();
        if layout == "broken" {
            data[0] = 0x80;
        }
        data
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) && calls < 2_000_000 / n {
                let inputs: Vec<Vec<i32>> = (0..batch).map(|_| random.data(layout, n)).collect();
                let start = Instant::now();
                for data in inputs {
                    let valid = black_box(solve(black_box(data)));
                    debug_assert_eq!(valid, layout != "broken");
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
    for layout in ["text", "ascii", "mixed", "broken"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("shift_table", shift_table as Solution),
                ("from_utf8", from_utf8 as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>11.1} ns");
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
