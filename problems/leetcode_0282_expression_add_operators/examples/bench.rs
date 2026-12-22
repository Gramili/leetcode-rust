//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0282_expression_add_operators --example bench`
//!
//! n je broj cifara (zadatak dozvoljava do 10). Rasporedi:
//! - `small`: cifre od 1 do 9, cilj od -50 do 50, pa odgovora ima mnogo;
//! - `large`: iste cifre, a cilj je bilo koji broj od 32 bita, pa odgovora
//!   skoro nikad nema;
//! - `zeros`: sve nule i cilj 0, najviše mogućih odgovora.
//!
//! `bounded` nije rešenje sa stranice: to je `backtracking` koji napušta
//! granu kad ni najveći mogući ostatak ne može da stigne do cilja.

use leetcode_0282_expression_add_operators::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;

fn bounded(num: String, target: i32) -> Vec<String> {
    struct Search<'a> {
        num: &'a str,
        target: i64,
        text: String,
        found: Vec<String>,
        /// Sve preostale cifre kao jedan broj: više od toga ne mogu dati.
        rest: Vec<i64>,
    }
    impl Search<'_> {
        fn extend(&mut self, at: usize, value: i64, last: i64) {
            if at == self.num.len() {
                if value == self.target {
                    self.found.push(self.text.clone());
                }
                return;
            }
            let away = (self.target - (value - last)).abs();
            if at > 0 && away >= (last.abs() + 1) * (self.rest[at] + 1) {
                return;
            }
            let mut number = 0;
            for end in at + 1..=self.num.len() {
                number = number * 10 + i64::from(self.num.as_bytes()[end - 1] - b'0');
                if at == 0 {
                    self.step("", 0, end, number, number);
                } else {
                    let product = last * number;
                    self.step("+", at, end, value + number, number);
                    self.step("-", at, end, value - number, -number);
                    self.step("*", at, end, value - last + product, product);
                }
                if number == 0 {
                    break;
                }
            }
        }
        fn step(&mut self, sign: &str, at: usize, end: usize, value: i64, last: i64) {
            let length = self.text.len();
            self.text.push_str(sign);
            self.text.push_str(&self.num[at..end]);
            self.extend(end, value, last);
            self.text.truncate(length);
        }
    }
    let rest = (0..num.len()).map(|i| num[i..].parse().unwrap()).collect();
    let mut search = Search {
        num: &num,
        target: i64::from(target),
        text: String::with_capacity(2 * num.len()),
        found: Vec::new(),
        rest,
    };
    search.extend(0, 0, 0);
    search.found
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji ulaz.
/// Oslobađanje odgovora se ne meri.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    let batch = (4_usize.pow(8) / 4_usize.pow(n as u32)).clamp(2, 200);
    let inputs: Vec<(String, i32)> = (0..batch)
        .map(|_| {
            let digit = |_| char::from(b'1' + below(9) as u8);
            match layout {
                "zeros" => ("0".repeat(n), 0),
                "small" => ((0..n).map(digit).collect(), below(101) as i32 - 50),
                _ => ((0..n).map(digit).collect(), below(1 << 32) as u32 as i32),
            }
        })
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let copies = inputs.clone();
                let mut answers = Vec::with_capacity(batch);
                let start = Instant::now();
                for (num, target) in copies {
                    answers.push(solve(black_box(num), black_box(target)));
                }
                spent += start.elapsed();
                black_box(answers);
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
    for layout in ["small", "large", "zeros"] {
        let mut rows = Vec::new();
        for n in 1..=10 {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("bounded", bounded as Solution)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<15} {ns:>13.1} ns");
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
