//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0246_strobogrammatic_number --example bench`
//!
//! n je broj cifara (zadatak dozvoljava do 50). Rasporedi: `yes` su ispravni
//! brojevi, pa se svaki pregleda do kraja; `any` su nasumične cifre od 0 do
//! 9, pa većina otpadne na prvoj ili drugoj proveri.
//!
//! Dva oblika nisu na stranici: `match_pairs` je `two_ends` sa parovima
//! nabrojanim u `match`, umesto tabele, a `every_pair` poredi tekst sa
//! obrnutim preko `zip` i `all`, dakle svaki par gleda dvaput.

use leetcode_0246_strobogrammatic_number::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [1, 2, 5, 10, 20, 50];
const ROUNDS: usize = 15;

fn match_pairs(num: String) -> bool {
    let digits = num.as_bytes();
    let n = digits.len();
    for left in 0..n.div_ceil(2) {
        match (digits[left], digits[n - 1 - left]) {
            (b'0', b'0') | (b'1', b'1') | (b'8', b'8') => {}
            (b'6', b'9') | (b'9', b'6') => {}
            _ => return false,
        }
    }
    true
}

fn every_pair(num: String) -> bool {
    num.bytes().zip(num.bytes().rev()).all(|pair| {
        matches!(
            pair,
            (b'0', b'0') | (b'1', b'1') | (b'8', b'8') | (b'6', b'9') | (b'9', b'6')
        )
    })
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji broj.
/// Rešenje potroši svoj tekst, pa u vreme ulazi i njegovo oslobađanje.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = 4_000;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        let mut digits = vec![b'0'; n];
                        for i in 0..n {
                            if layout == "any" {
                                digits[i] = b'0' + below(10) as u8;
                            } else if i < n.div_ceil(2) {
                                let middle = i == n - 1 - i;
                                let k = if middle { below(3) } else { below(5) };
                                digits[i] = b"01869"[k];
                                digits[n - 1 - i] = b"01896"[k];
                            }
                        }
                        String::from_utf8(digits).expect("samo cifre")
                    })
                    .collect();
                let start = Instant::now();
                for num in inputs {
                    black_box(solve(black_box(num)));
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
    for layout in ["yes", "any"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("match_pairs", match_pairs as Solution),
                ("every_pair", every_pair),
            ]) {
                let ns = measure(black_box(solve), layout, n);
                println!("{layout:<4} n={n:>3}  {name:<13} {ns:>8.1} ns");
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
