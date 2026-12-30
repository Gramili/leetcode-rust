//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0439_ternary_expression_parser --example bench`
//!
//! n je najveća dužina zapisa (zadatak dozvoljava do 10.000); zapis sa q
//! uslova ima 4q + 1 znakova. Uslovi su nasumični, osim gde piše drugačije.
//! - `mixed`: na svakom mestu nasumično koliko uslova ide u koju granu;
//! - `first`: svi uslovi su u prvoj grani, `T?F?T?...1:2:3`;
//! - `second`: svi uslovi su u drugoj grani, `F?1:T?2:F?3:4`;
//! - `last`: kao `second`, ali su svi uslovi F, pa je odgovor na kraju;
//! - `skipped`: prvi uslov je F, a skoro ceo zapis je njegova prva grana,
//!   nasumičnog oblika. Preskakanje je tu najduže.
//!
//! Način koji nije na stranici: `every_char` je `skip_branch` koji pri
//! preskakanju gleda svaki znak, a ne samo razdvajače.

use leetcode_0439_ternary_expression_parser::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [5, 29, 101, 1_001, 10_000];
const ROUNDS: usize = 15;

fn every_char(expression: String) -> String {
    let bytes = expression.as_bytes();
    let mut at = 0;
    while bytes.get(at + 1) == Some(&b'?') {
        let holds = bytes[at] == b'T';
        at += 2;
        if !holds {
            let mut open = 1;
            while open > 0 {
                match bytes[at] {
                    b'?' => open += 1,
                    b':' => open -= 1,
                    _ => {}
                }
                at += 1;
            }
        }
    }
    char::from(bytes[at]).to_string()
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }

    fn grow(&mut self, layout: &str, questions: usize, out: &mut String) {
        if questions == 0 {
            out.push(char::from(b"0123456789TF"[self.below(12)]));
            return;
        }
        let first = match layout {
            "first" => questions - 1,
            "second" | "last" => 0,
            _ => self.below(questions),
        };
        let holds = layout != "last" && self.below(2) == 0;
        out.push_str(if holds { "T?" } else { "F?" });
        self.grow(layout, first, out);
        out.push(':');
        self.grow(layout, questions - 1 - first, out);
    }

    fn make(&mut self, layout: &str, n: usize) -> String {
        let questions = (n - 1) / 4;
        let mut out = String::with_capacity(n);
        if layout == "skipped" {
            out.push_str("F?");
            self.grow(layout, questions - 1, &mut out);
            out.push(':');
            self.grow(layout, 0, &mut out);
        } else {
            self.grow(layout, questions, &mut out);
        }
        out
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv u krugu dobija drugačiji
/// zapis, a kopije se prave van merenja.
fn measure(solve: Solution, inputs: &[String]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for text in batch {
                    black_box(solve(black_box(text)));
                }
                spent += start.elapsed();
                calls += inputs.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut random = Random(0x0123_4567_89AB_CDEF);
    let mut sections = Vec::new();
    for layout in ["mixed", "first", "second", "last", "skipped"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = (400_000 / n).clamp(40, 5_000);
            let inputs: Vec<_> = (0..count).map(|_| random.make(layout, n)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("every_char", every_char as Solution)])
            {
                for text in &inputs[..40] {
                    assert_eq!(solve(text.clone()), SOLUTIONS[1].1(text.clone()));
                }
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={n:>6}  {name:<14} {ns:>11.1} ns");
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
