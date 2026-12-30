//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0438_find_all_anagrams_in_a_string --example bench`
//!
//! n je dužina teksta (zadatak dozvoljava do 30.000). Rasporedi:
//! - `letters`: 26 slova nasumično, obrazac od 10 slova isečen iz teksta;
//! - `few`: samo slova a, b i c, obrazac od 10 slova isečen iz teksta;
//! - `half`: 26 slova nasumično, obrazac dug kao pola teksta;
//! - `same`: jedno slovo, obrazac dug kao pola teksta, pa je svako mesto
//!   pogodak.
//!
//! Još dva načina nisu rešenja sa stranice: `compare_tables` je prozor
//! stalne širine koji u svakom koraku poredi svih 26 brojača, a
//! `letter_sum` svakom slovu dodeli slučajan broj od 64 bita i poredi samo
//! zbirove, bez potvrde, pa teoretski može da pogreši.

use leetcode_0438_find_all_anagrams_in_a_string::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [20, 100, 1_000, 10_000, 30_000];
const ROUNDS: usize = 15;

fn compare_tables(s: String, p: String) -> Vec<i32> {
    let (text, width) = (s.as_bytes(), p.len());
    if width > text.len() {
        return Vec::new();
    }
    let (mut need, mut have) = ([0_u32; 26], [0_u32; 26]);
    for (a, b) in p.bytes().zip(text) {
        need[usize::from(a - b'a')] += 1;
        have[usize::from(b - b'a')] += 1;
    }
    let mut found = Vec::new();
    if need == have {
        found.push(0);
    }
    for (start, (left, right)) in (1..).zip(text.iter().zip(&text[width..])) {
        have[usize::from(left - b'a')] -= 1;
        have[usize::from(right - b'a')] += 1;
        if need == have {
            found.push(start);
        }
    }
    found
}

fn letter_sum(s: String, p: String) -> Vec<i32> {
    let mut state = 0x9E37_79B9_7F4A_7C15_u64;
    let codes: [u64; 26] = std::array::from_fn(|_| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    });
    let code = |byte: &u8| codes[usize::from(byte - b'a')];
    let sum = |part: &[u8]| part.iter().map(code).fold(0, u64::wrapping_add);
    let (text, width) = (s.as_bytes(), p.len());
    if width > text.len() {
        return Vec::new();
    }
    let need = sum(p.as_bytes());
    let mut have = sum(&text[..width]);
    let mut found = Vec::new();
    if need == have {
        found.push(0);
    }
    for (start, (left, right)) in (1..).zip(text.iter().zip(&text[width..])) {
        have = have.wrapping_sub(code(left)).wrapping_add(code(right));
        if need == have {
            found.push(start);
        }
    }
    found
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn make(&mut self, layout: &str, n: usize) -> (String, String) {
        let kinds = match layout {
            "few" => 3,
            "same" => 1,
            _ => 26,
        };
        let first = self.below(26 / kinds) as u8 + b'a';
        let text: Vec<u8> = (0..n).map(|_| first + self.below(kinds) as u8).collect();
        let m = if matches!(layout, "half" | "same") {
            n / 2
        } else {
            10
        };
        // isečak iz teksta, ispremeštan, pa bar jedan pogodak postoji
        let at = self.below(n - m + 1);
        let mut pattern = text[at..at + m].to_vec();
        for i in (1..m).rev() {
            pattern.swap(i, self.below(i + 1));
        }
        (
            String::from_utf8(text).unwrap(),
            String::from_utf8(pattern).unwrap(),
        )
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
fn measure(solve: Solution, layout: &str, n: usize, slow: bool) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let rounds = if slow { 3 } else { ROUNDS };
    let batch = if slow {
        1
    } else {
        (100_000 / n).clamp(4, 2_000)
    };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<_> = (0..batch).map(|_| random.make(layout, n)).collect();
                let start = Instant::now();
                for (s, p) in inputs {
                    black_box(solve(black_box(s), black_box(p)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let extra = [
        ("compare_tables", compare_tables as Solution),
        ("letter_sum", letter_sum),
    ];
    let mut random = Random(0x0123_4567_89AB_CDEF);
    let mut sections = Vec::new();
    for layout in ["letters", "few", "half", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let (s, p) = random.make(layout, n);
                let want = SOLUTIONS[2].1(s.clone(), p.clone());
                assert_eq!(solve(s, p), want, "{name}");
                let slow = name == "count_each" && matches!(layout, "half" | "same") && n >= 10_000;
                let ns = measure(solve, layout, n, slow);
                println!("{layout:<8} n={n:>6}  {name:<14} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
