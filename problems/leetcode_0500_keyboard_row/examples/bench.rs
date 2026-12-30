//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0500_keyboard_row --example bench`
//!
//! `n` je broj slova u reči; svaki poziv dobija 20 drugih reči. Rasporedi:
//! - `any`: slučajna slova, pa strano stigne već na početku;
//! - `good`: sve reči su cele iz jednog reda, slučajno izabranog;
//! - `last`: reč je iz jednog reda, a samo poslednje slovo nije.
//!
//! Dva načina nisu rešenja sa stranice: `mask_exit` maskom reda prvog slova
//! proverava slovo po slovo i staje na prvom stranom, a `table_all` je
//! tabela koja prolazi celu reč i kad je strano slovo već nađeno.

use leetcode_0500_keyboard_row::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [2, 5, 10, 30, 100];
const ROUNDS: usize = 15;
const ROWS: [&str; 3] = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

fn mask_exit(mut words: Vec<String>) -> Vec<String> {
    let bit = |b: u8| 1_u32 << (b & 31);
    let rows = ROWS.map(|row| row.bytes().fold(0, |set, b| set | bit(b)));
    words.retain(|word| {
        let first = bit(word.as_bytes()[0]);
        let row = rows.into_iter().find(|row| row & first != 0).unwrap_or(0);
        word.bytes().all(|b| row & bit(b) != 0)
    });
    words
}

fn table_all(mut words: Vec<String>) -> Vec<String> {
    // red kao bit: preko cele reči se skuplja koji su se redovi javili
    let mut row = [0_u8; 32];
    for (i, text) in ROWS.iter().enumerate() {
        for b in text.bytes() {
            row[(b & 31) as usize] = 1 << i;
        }
    }
    words.retain(|word| {
        let seen = word
            .bytes()
            .fold(0, |seen, b| seen | row[(b & 31) as usize]);
        seen.count_ones() == 1
    });
    words
}

fn random() -> impl FnMut(usize) -> usize {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    }
}

fn input(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<String> {
    let word = |_| {
        let home = below(3);
        (0..n)
            .map(|i| {
                let row = match layout {
                    "any" => ROWS.concat(),
                    "last" if i + 1 == n => ROWS[(home + 1 + below(2)) % 3].to_string(),
                    _ => ROWS[home].to_string(),
                };
                let c = char::from(row.as_bytes()[below(row.len())]);
                if below(2) == 0 {
                    c.to_ascii_uppercase()
                } else {
                    c
                }
            })
            .collect()
    };
    (0..20).map(word).collect()
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri, a
/// oslobađanje reči koje nisu prošle je deo rešenja i meri se.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut below = random();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<String>> =
                    (0..200).map(|_| input(layout, n, &mut below)).collect();
                let mut results = Vec::with_capacity(200);
                let start = Instant::now();
                for words in inputs {
                    results.push(solve(black_box(words)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += 200;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let extra: [(&str, Solution); 2] = [("mask_exit", mask_exit), ("table_all", table_all)];
    let mut below = random();
    for round in 0..600 {
        let layout = ["any", "good", "last"][round % 3];
        let words = input(layout, 1 + round % 12, &mut below);
        for (name, solve) in extra {
            assert_eq!(
                solve(words.clone()),
                SOLUTIONS[0].1(words.clone()),
                "{name}"
            );
        }
    }

    let mut sections = Vec::new();
    for layout in ["any", "good", "last"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<5} n={n:>4}  {name:<12} {ns:>10.0} ns");
                fields.push(format!("\"{name}\": {ns:.0}"));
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
