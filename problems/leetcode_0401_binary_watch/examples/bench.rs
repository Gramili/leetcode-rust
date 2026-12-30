//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0401_binary_watch --example bench`
//!
//! n je broj upaljenih lampica. Ulaza ima samo jedanaest, pa se u rasporedu
//! `count` isti ponavlja, i procesor može da upamti grananja. Zato postoji i
//! `mixed`: svih jedanaest ulaza ispremeštano, a vreme je po pozivu; to nije
//! raspored sa grafikona. Sat se čita oko celog kruga.
//!
//! `by_hand` nije rešenje sa stranice: to je `all_times` koji tekst sastavlja
//! znak po znak, bez `format!`.

use leetcode_0401_binary_watch::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;

fn by_hand(turned_on: i32) -> Vec<String> {
    let digit = |d: u32| char::from(b'0' + d as u8);
    let mut times = Vec::new();
    for hour in 0..12_u32 {
        for minute in 0..60_u32 {
            if (hour.count_ones() + minute.count_ones()) as i32 == turned_on {
                let mut text = String::with_capacity(5);
                if hour > 9 {
                    text.push('1');
                }
                text.push(digit(hour % 10));
                text.push(':');
                text.push(digit(minute / 10));
                text.push(digit(minute % 10));
                times.push(text);
            }
        }
    }
    times
}

/// Medijana po pozivu, u nanosekundama; `inputs` je ono što se bira.
fn measure(solve: Solution, inputs: &[i32]) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(20) {
                // Svaki ulaz jednako često, u slučajnom redosledu.
                let mut batch: Vec<i32> = (0..110).map(|i| inputs[i % inputs.len()]).collect();
                for i in (1..batch.len()).rev() {
                    batch.swap(i, below(i + 1));
                }
                let start = Instant::now();
                for &turned_on in &batch {
                    black_box(solve(black_box(turned_on)));
                }
                spent += start.elapsed();
                calls += batch.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn row(n: i32, inputs: &[i32]) -> String {
    let mut fields = vec![format!("\"n\": {n}")];
    for (name, solve) in SOLUTIONS
        .into_iter()
        .chain([("by_hand", by_hand as Solution)])
    {
        let ns = measure(solve, inputs);
        println!("n={n:>3}  {name:<13} {ns:>10.1} ns");
        fields.push(format!("\"{name}\": {ns:.1}"));
    }
    format!("    {{{}}}", fields.join(", "))
}

fn main() {
    // Osa grafikona je logaritamska, pa ulaz 0 ide u poseban odeljak.
    let count: Vec<String> = (1..=10).map(|n| row(n, &[n])).collect();
    let zero = row(0, &[0]);
    let every: Vec<i32> = (0..=10).collect();
    let mixed = row(11, &every);
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = format!(
        "{{\n  \"count\": [\n{}\n  ],\n  \"zero\": [\n{zero}\n  ],\n  \"mixed\": [\n{mixed}\n  ]\n}}\n",
        count.join(",\n")
    );
    std::fs::write(&path, body).expect("upis bench.json");
    println!("-> {path}");
}
