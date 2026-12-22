//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0140_word_break_2 --example bench`
//!
//! `n` je dužina teksta; zadatak dozvoljava do 20 znakova i 1.000 reči.
//! - `sentence`: 25 reči od 2 do 5 slova iz azbuke od 4, tekst od njih;
//! - `many`: `aaa…a` i reči `a` i `aa`, pa rečenica ima Fibonačijev broj;
//! - `trap`: `aaa…ab` i reči `a` do deset slova `a`; rečenica nema.
//!
//! U `many` i `trap` rečnik dobija i 20 nasumičnih reči od slova c do z,
//! različitih za svaki ulaz.

use leetcode_0140_word_break_2::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [4, 8, 12, 16, 20];
const ROUNDS: usize = 11;
/// Različitih ulaza po veličini: isti ulaz bi procesor naučio napamet.
const VARIANTS: usize = 8;

struct Rng(u64);
impl Rng {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }
    fn word(&mut self, shortest: usize, longest: usize, from: u8, letters: usize) -> String {
        let len = shortest + self.below(longest - shortest + 1);
        (0..len)
            .map(|_| (from + self.below(letters) as u8) as char)
            .collect()
    }
}

type Input = (String, Vec<String>);

fn distinct(words: &mut Vec<String>, count: usize, mut make: impl FnMut() -> String) {
    while words.len() < count {
        let w = make();
        if !words.contains(&w) {
            words.push(w);
        }
    }
}

fn input(layout: &str, n: usize, seed: u64) -> Input {
    let mut rng = Rng(0x2545_F491_4F6C_DD1D ^ seed.wrapping_mul(0x9E37_79B9_7F4A_7C15));
    let mut words: Vec<String> = match layout {
        "many" => vec!["a".into(), "aa".into()],
        "trap" => (1..=10).map(|k| "a".repeat(k)).collect(),
        _ => Vec::new(),
    };
    if layout == "sentence" {
        distinct(&mut words, 25, || rng.word(2, 5, b'a', 4));
        let mut s = String::new();
        while s.len() < n {
            s.push_str(&words[rng.below(words.len())]);
        }
        s.truncate(n);
        return (s, words);
    }
    let count = words.len() + 20;
    distinct(&mut words, count, || rng.word(1, 10, b'c', 24));
    let s = match layout {
        "many" => "a".repeat(n),
        _ => format!("{}b", "a".repeat(n - 1)),
    };
    (s, words)
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rečnika i odgovora se ne mere.
fn measure(solve: Solver, inputs: &[Input], answers: usize, budget: Duration) -> f64 {
    // Oslobađanja se pamte u nizu od 4.096 mesta, pa grupa mora da stane.
    let per_call = inputs[0].1.len() + 2 * answers + 60;
    let group = (3_500 / per_call).clamp(1, inputs.len());
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let mut next = 0;
            while spent < budget {
                let batch: Vec<Input> = (0..group)
                    .map(|k| inputs[(next + k) % inputs.len()].clone())
                    .collect();
                next += group;
                calls += group as u32;
                spent += without_free(|| {
                    let start = Instant::now();
                    for (s, words) in batch {
                        black_box(solve(black_box(s), black_box(words)));
                    }
                    start.elapsed()
                });
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["sentence", "many", "trap"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let inputs: Vec<Input> = (0..VARIANTS as u64)
                .map(|v| input(layout, n, v * 1_000 + n as u64))
                .collect();
            // Svi moraju da se slože pre merenja, bez obzira na redosled.
            let answers: Vec<Vec<String>> = inputs
                .iter()
                .map(|(s, w)| {
                    let mut a = SOLUTIONS[2].1(s.clone(), w.clone());
                    a.sort();
                    a
                })
                .collect();
            let most = answers.iter().map(Vec::len).max().unwrap_or(0);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                for ((s, words), want) in inputs.iter().zip(&answers) {
                    let mut got = solve(s.clone(), words.clone());
                    got.sort();
                    assert_eq!(&got, want, "{name}");
                }
                let slow = name == "backtracking" && layout == "trap";
                let budget = Duration::from_millis(if slow { 40 } else { 8 });
                let ns = measure(solve, &inputs, most, budget);
                println!("{layout:<8} n={n:>4}  {name:<13} {ns:>13.1} ns  (rečenica do {most})");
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
