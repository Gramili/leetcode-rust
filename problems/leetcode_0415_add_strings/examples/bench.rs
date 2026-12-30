//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0415_add_strings --example bench`
//!
//! n je broj cifara dužeg broja (zadatak dozvoljava do 10.000). Rasporedi:
//! `equal` su dva slučajna broja iste dužine, `short` ima drugi broj deset
//! puta kraći, a `carry` su same devetke plus slučajna cifra od 1 do 9.
//!
//! `wide_blocks` nije rešenje sa stranice: po 18 cifara se pročita kao broj,
//! sabere i ispiše nazad.

use leetcode_0415_add_strings::{SOLUTIONS, Solution};
use std::fmt::Write;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 5, 10, 20, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn wide_blocks(num1: String, num2: String) -> String {
    const SIZE: usize = 18;
    const BASE: u64 = 10_u64.pow(18);
    fn blocks(s: &str) -> impl Iterator<Item = u64> {
        let value = |part: &[u8]| part.iter().fold(0, |n, c| n * 10 + u64::from(c - b'0'));
        s.as_bytes().rchunks(SIZE).map(value)
    }
    let (mut a, mut b) = (blocks(&num1), blocks(&num2));
    let mut cells = Vec::with_capacity(num1.len().max(num2.len()) / SIZE + 2);
    let mut carry = 0;
    loop {
        let (x, y) = (a.next(), b.next());
        if x.is_none() && y.is_none() {
            break;
        }
        let sum = x.unwrap_or(0) + y.unwrap_or(0) + carry;
        carry = u64::from(sum >= BASE);
        cells.push(sum - carry * BASE);
    }
    if carry == 1 {
        cells.push(1);
    }
    let mut out = String::with_capacity(cells.len() * SIZE);
    write!(out, "{}", cells.pop().unwrap()).unwrap();
    for cell in cells.iter().rev() {
        write!(out, "{cell:018}").unwrap();
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima druge brojeve.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state >> 20
    };
    let mut number = |length: usize, nines: bool| -> String {
        (0..length)
            .map(|i| match (i, nines) {
                (_, true) => '9',
                (0, _) => char::from(b'1' + (next() % 9) as u8),
                _ => char::from(b'0' + (next() % 10) as u8),
            })
            .collect()
    };
    let batch = (100_000 / n).clamp(1, 2_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<(String, String)> = (0..batch)
                    .map(|_| {
                        let other = match layout {
                            "equal" => n,
                            "short" => n.div_ceil(10),
                            _ => 1,
                        };
                        (number(n, layout == "carry"), number(other, false))
                    })
                    .collect();
                let mut kept = Vec::with_capacity(batch);
                let start = Instant::now();
                for (a, b) in inputs {
                    kept.push(black_box(solve(black_box(a), black_box(b))));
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
    for layout in ["equal", "short", "carry"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = ("wide_blocks", wide_blocks as Solution);
            for (name, solve) in SOLUTIONS.into_iter().chain([extra]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<15} {ns:>10.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da premeštanje projekta ne smeta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
