//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0344_reverse_string --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Sadržaj ne utiče na
//! broj koraka, pa je raspored samo jedan. Nizovi se prave i oslobađaju
//! van merenja, a drugi niz kod `second_array` ulazi u njega.
//!
//! Još tri oblika iste zamisli nisu rešenja sa stranice: `indexes` je
//! `two_pointers` sa dva indeksa i `swap`, `by_fours` menja po četiri
//! znaka sa svakog kraja, a `library` je gotova metoda `reverse`.

#![allow(clippy::ptr_arg)]

use leetcode_0344_reverse_string::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn indexes(s: &mut Vec<char>) {
    let (mut left, mut right) = (0, s.len().saturating_sub(1));
    while left < right {
        s.swap(left, right);
        left += 1;
        right -= 1;
    }
}

fn by_fours(s: &mut Vec<char>) {
    let half = s.len() / 2;
    let (front, back) = s.split_at_mut(half);
    // Bez srednjeg znaka neparnog niza: obe strane su jednako dugačke.
    let skip = back.len() - half;
    let back = &mut back[skip..];
    let mut front = front.chunks_exact_mut(4);
    let mut back = back.rchunks_exact_mut(4);
    for (a, b) in (&mut front).zip(&mut back) {
        let (left, right) = ([a[3], a[2], a[1], a[0]], [b[3], b[2], b[1], b[0]]);
        a.copy_from_slice(&right);
        b.copy_from_slice(&left);
    }
    // Najviše tri znaka po strani.
    let (front, back) = (front.into_remainder(), back.into_remainder());
    for (a, b) in front.iter_mut().zip(back.iter_mut().rev()) {
        std::mem::swap(a, b);
    }
}

fn library(s: &mut Vec<char>) {
    s.reverse();
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugi niz.
fn measure(solve: Solution, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut letter = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        char::from(32 + ((state >> 20) % 95) as u8)
    };
    let batch = (200_000 / n).clamp(1, 2_000);
    let mut inputs: Vec<Vec<char>> = (0..batch)
        .map(|_| (0..n).map(|_| letter()).collect())
        .collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                for s in &mut inputs {
                    solve(black_box(s));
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
    // Dodaci moraju da rade isto što i rešenja, inače poređenje ne vredi.
    for n in 0..40_u8 {
        let s: Vec<char> = (0..n).map(|i| char::from(40 + i)).collect();
        let expected: Vec<char> = s.iter().rev().copied().collect();
        for solve in [indexes, by_fours, library] {
            let mut got = s.clone();
            solve(&mut got);
            assert_eq!(got, expected);
        }
    }
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain([
            ("indexes", indexes as Solution),
            ("by_fours", by_fours as Solution),
            ("library", library as Solution),
        ]) {
            let ns = measure(solve, n);
            println!("n={n:>7}  {name:<12} {ns:>11.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let json = format!("{{\n  \"any\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, json).expect("upis bench.json");
    println!("-> {path}");
}
