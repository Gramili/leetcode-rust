//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0424_longest_repeating_character_replacement --example bench`
//!
//! Na osi je dužina teksta, do 100.000, koliko zadatak dozvoljava. Rasporedi:
//! - `random`: slučajna slova A–Z, k = 10, pa su dobri delovi kratki;
//! - `two`: samo A i B, slučajno, k = 10;
//! - `runs`: nizovi od 1 do 12 istih slova, k = 10;
//! - `rare`: slovo A, a u proseku svako stoto je drugo; k = 1% dužine, pa
//!   su dobri delovi dugi koliko i ceo tekst.
//!
//! Još dva načina nisu rešenja sa stranice: `by_length` traži dužinu
//! binarnom pretragom, a `exact_most` je jedan prozor koji se skuplja i
//! najčešće slovo svaki put traži među 26 brojača.

use leetcode_0424_longest_repeating_character_replacement::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 11;

fn by_length(s: String, k: i32) -> i32 {
    let (bytes, k) = (s.as_bytes(), k as usize);
    // Da li postoji dobar deo baš ove dužine: prozor stalne širine.
    let fits = |len: usize| {
        let mut counts = [0; 26];
        bytes.iter().enumerate().any(|(right, &byte)| {
            let slot = &mut counts[usize::from(byte - b'A')];
            *slot += 1;
            let good = *slot + k >= len;
            if right + 1 >= len {
                counts[usize::from(bytes[right + 1 - len] - b'A')] -= 1;
            }
            good
        })
    };
    let (mut good, mut bad) = ((k + 1).min(bytes.len()), bytes.len() + 1);
    while bad - good > 1 {
        let middle = good + (bad - good) / 2;
        if fits(middle) {
            good = middle;
        } else {
            bad = middle;
        }
    }
    good as i32
}

fn exact_most(s: String, k: i32) -> i32 {
    let (bytes, k) = (s.as_bytes(), k as usize);
    let mut counts = [0_u32; 26];
    let (mut left, mut best) = (0, 0);
    for (right, &byte) in bytes.iter().enumerate() {
        counts[usize::from(byte - b'A')] += 1;
        while right + 1 - left - counts.iter().fold(0, |a, &b| a.max(b)) as usize > k {
            counts[usize::from(bytes[left] - b'A')] -= 1;
            left += 1;
        }
        best = best.max(right + 1 - left);
    }
    best as i32
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) % limit
    }
}

fn text(layout: &str, n: usize, random: &mut Random) -> String {
    let mut s = String::with_capacity(n);
    while s.len() < n {
        let kinds = if layout == "two" { 2 } else { 26 };
        let mut letter = char::from(b'A' + random.below(kinds) as u8);
        if layout == "rare" && random.below(100) != 0 {
            letter = 'A';
        }
        let times = if layout == "runs" {
            1 + random.below(12) as usize
        } else {
            1
        };
        for _ in 0..times.min(n - s.len()) {
            s.push(letter);
        }
    }
    s
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let k = if layout == "rare" { n as i32 / 100 } else { 10 };
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| text(layout, n, &mut random)).collect();
                let start = Instant::now();
                for s in inputs {
                    black_box(solve(black_box(s), black_box(k)));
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
    let mut random = Random(7);
    for _ in 0..2_000 {
        let (n, kinds) = (1 + random.below(40), 1 + random.below(5));
        let s: String = (0..n)
            .map(|_| char::from(b'A' + random.below(kinds) as u8))
            .collect();
        let k = random.below(n + 2) as i32;
        let expected = SOLUTIONS[2].1(s.clone(), k);
        assert_eq!(by_length(s.clone(), k), expected, "{s} {k}");
        assert_eq!(exact_most(s.clone(), k), expected, "{s} {k}");
    }

    let mut sections = Vec::new();
    for layout in ["random", "two", "runs", "rare"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("by_length", by_length as Solution),
                ("exact_most", exact_most as Solution),
            ]) {
                // Dug dobar deo: milijarde koraka.
                if name == "brute_force" && layout == "rare" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<18} {ns:>13.1} ns");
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
