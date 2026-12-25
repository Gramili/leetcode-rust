//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0293_flip_game --example bench`
//!
//! n je dužina reda (zadatak dozvoljava do 500). Rasporedi: `plus` su sami
//! plusevi, dakle n - 1 potez; `mixed` je slučajan red, sa oko n / 4 poteza;
//! `none` ima plus i minus naizmenično, dakle nijedan potez.
//!
//! Još četiri načina nisu rešenja sa stranice: `format` i `concat` slažu
//! ista tri dela gotovom naredbom, `copy_then_patch` prepiše red pa izmeni
//! dva znaka, a `flip_bytes` je `flip_and_undo` nad bajtovima.

use leetcode_0293_flip_game::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [4, 10, 50, 100, 500];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as usize % limit
    }
}

fn with_format(s: String) -> Vec<String> {
    let mut moves = Vec::new();
    for (i, pair) in s.as_bytes().windows(2).enumerate() {
        if pair == b"++" {
            moves.push(format!("{}--{}", &s[..i], &s[i + 2..]));
        }
    }
    moves
}

fn copy_then_patch(s: String) -> Vec<String> {
    let mut moves = Vec::new();
    for (i, pair) in s.as_bytes().windows(2).enumerate() {
        if pair == b"++" {
            let mut next = s.clone();
            next.replace_range(i..i + 2, "--");
            moves.push(next);
        }
    }
    moves
}

fn concat(s: String) -> Vec<String> {
    let mut moves = Vec::new();
    for (i, pair) in s.as_bytes().windows(2).enumerate() {
        if pair == b"++" {
            moves.push([&s[..i], "--", &s[i + 2..]].concat());
        }
    }
    moves
}

fn flip_bytes(s: String) -> Vec<String> {
    let mut row = s.into_bytes();
    let mut moves = Vec::new();
    for i in 1..row.len() {
        if row[i - 1] == b'+' && row[i] == b'+' {
            row[i - 1..=i].fill(b'-');
            moves.push(String::from_utf8(row.clone()).expect("ascii"));
            row[i - 1..=i].fill(b'+');
        }
    }
    moves
}

fn input(layout: &str, n: usize, random: &mut Random) -> String {
    let sign = |i: usize, random: &mut Random| match layout {
        "plus" => '+',
        "mixed" => ['+', '-'][random.below(2)],
        _ => ['+', '-'][i % 2],
    };
    (0..n).map(|i| sign(i, random)).collect()
}

/// Medijana po pozivu, u nanosekundama. Meri se i oslobađanje odgovora, jer
/// je zauzimanje memorije za svaki potez deo cene.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (20_000 / (n * n)).clamp(20, 500);
    let inputs: Vec<_> = (0..batch).map(|_| input(layout, n, &mut random)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let copies = inputs.clone();
                let start = Instant::now();
                for row in copies {
                    black_box(solve(black_box(row)));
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
    // Odgovor za 500 pluseva ima oko 250 KB. Posle svakog oslobađanja bi
    // alokator tu memoriju vratio sistemu, pa bi je sledeći poziv ponovo
    // tražio, i to ne kod svih rešenja jednako. Kad se jednom oslobodi
    // veliki komad, glibc taj prag podigne i memorija ostaje kod programa.
    drop(black_box(vec![1_u8; 8 << 20]));

    let mut sections = Vec::new();
    for layout in ["plus", "mixed", "none"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let others: [(&str, Solution); 4] = [
                ("format", with_format),
                ("copy_then_patch", copy_then_patch),
                ("flip_bytes", flip_bytes),
                ("concat", concat),
            ];
            for (name, solve) in SOLUTIONS.into_iter().chain(others) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<16} {ns:>11.1} ns");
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
