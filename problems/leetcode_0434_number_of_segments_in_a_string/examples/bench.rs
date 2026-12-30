//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0434_number_of_segments_in_a_string --example bench`
//!
//! Tri rasporeda ulaza; `n` je dužina celog teksta (zadatak daje do 300):
//! - `text`: reči od 1 do 9 znakova, sa po jednim razmakom;
//! - `spaces`: svaki znak je razmak ili slovo, sa istom šansom;
//! - `one`: ceo tekst je jedna reč.
//!
//! Još dva načina nisu rešenja sa stranice: `ascii_split` je gotova podela
//! samo za ASCII razmake, a `byte_sum` je `word_starts` sa zbirom u u8, koji
//! je ispravan samo do 510 znakova.

use leetcode_0434_number_of_segments_in_a_string::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [3, 10, 30, 100, 300];
const ROUNDS: usize = 15;

fn ascii_split(s: String) -> i32 {
    s.split_ascii_whitespace().count() as i32
}

fn byte_sum(s: String) -> i32 {
    let text = s.as_bytes();
    let Some((&first, rest)) = text.split_first() else {
        return 0;
    };
    let later: u8 = text
        .iter()
        .zip(rest)
        .map(|(&prev, &byte)| u8::from((prev == b' ') & (byte != b' ')))
        .sum();
    i32::from(first != b' ') + i32::from(later)
}

/// `count` različitih ulaza. Kad bi se ponavljao isti, procesor bi grananja
/// naučio napamet.
fn inputs(layout: &str, n: usize, count: usize, seed: u64) -> Vec<String> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            let mut word = 1 + next(9);
            (0..n)
                .map(|_| {
                    let space = match layout {
                        "text" => word == 0,
                        "spaces" => next(2) == 0,
                        _ => false,
                    };
                    if space {
                        word = 1 + next(9);
                        return ' ';
                    }
                    word = word.saturating_sub(1);
                    char::from(b'a' + next(26) as u8)
                })
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// memorije se ne mere: na kratkim ulazima traju duže od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    // Mnogo poziva po jednom čitanju sata, ali dovoljno malo da sve stane u keš.
    let size = (30_000 / n).clamp(100, 1_000);
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(2) && calls < 200_000 {
                seed += 1;
                let batch = inputs(layout, n, size, seed);
                spent += without_free(|| {
                    let start = Instant::now();
                    for input in batch {
                        black_box(solve(black_box(input)));
                    }
                    start.elapsed()
                });
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut measured = SOLUTIONS.to_vec();
    measured.extend([
        ("ascii_split", ascii_split as Solver),
        ("byte_sum", byte_sum),
    ]);
    let mut sections = Vec::new();
    for layout in ["text", "spaces", "one"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for &(name, solve) in &measured {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>8.1} ns");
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
