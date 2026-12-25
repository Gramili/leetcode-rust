//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0336_palindrome_pairs --example bench`
//!
//! Na osi je broj reči, do 5000, koliko zadatak dozvoljava. Rasporedi:
//! - `short`: slučajne reči od 1 do 8 slova;
//! - `long`: slučajne reči od 300 slova, najduže dozvoljene;
//! - `almost`: 300 slova a, a jedno drugačije. Skoro svaki deo je
//!   palindrom, pa provera slovo po slovo najduže traje;
//! - `twins`: po dve reči od 300 slova koje se razlikuju samo u prvom.
//!   Tada stablo ima najviše čvorova, oko 150 po reči.

use leetcode_0336_palindrome_pairs::{SOLUTIONS, Solver};
use std::collections::HashSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 3_000, 5_000];
const ROUNDS: usize = 9;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 11) % limit
    }
    fn letter(&mut self) -> u8 {
        b'a' + self.below(26) as u8
    }
}

/// Reči su različite, kao što zadatak garantuje.
fn words(layout: &str, n: usize, random: &mut Random) -> Vec<String> {
    let mut seen = HashSet::new();
    let mut words: Vec<String> = Vec::with_capacity(n);
    while words.len() < n {
        let word: Vec<u8> = match layout {
            "short" => (0..1 + random.below(8)).map(|_| random.letter()).collect(),
            "long" | "twins" => (0..300).map(|_| random.letter()).collect(),
            _ => {
                let mut word = vec![b'a'; 300];
                word[random.below(300) as usize] = b'b' + random.below(25) as u8;
                word
            }
        };
        let word = match layout {
            // svaka druga reč je prethodna sa sledećim slovom na početku
            "twins" if words.len() % 2 == 1 => {
                let mut twin: Vec<u8> = words[words.len() - 1].bytes().collect();
                twin[0] = b'a' + (twin[0] - b'a' + 1) % 26;
                twin
            }
            _ => word,
        };
        let word = String::from_utf8(word).expect("samo slova");
        if seen.insert(word.clone()) {
            words.push(word);
        }
    }
    words
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza se ne meri.
/// Kad jedan poziv traje desetine milisekundi, krugova je tri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (2_000 / n).clamp(1, 50);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples = Vec::new();
    let mut total = Duration::ZERO;
    while samples.len() < 3 || (samples.len() < ROUNDS && total < Duration::from_millis(250)) {
        let (mut spent, mut calls) = (Duration::ZERO, 0usize);
        while spent < Duration::from_millis(5) {
            let batch: Vec<_> = (0..size).map(|_| words(layout, n, &mut random)).collect();
            let start = Instant::now();
            for input in batch {
                black_box(solve(black_box(input)));
            }
            spent += start.elapsed();
            calls += size;
        }
        total += spent;
        samples.push(spent.as_nanos() as f64 / calls as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["short", "long", "almost", "twins"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<12} {ns:>13.1} ns");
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
