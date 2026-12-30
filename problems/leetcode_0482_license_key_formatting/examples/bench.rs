//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0482_license_key_formatting --example bench`
//!
//! n je dužina ulaza, zajedno sa crticama (zadatak dozvoljava do 100.000).
//! Rasporedi: `tidy` ima crticu posle svakih pet znakova i k = 4, `messy`
//! crticu na slučajnoj trećini mesta i k = 4, a `ones` je kao `messy`, ali
//! sa k = 1, pa crtica stoji posle svakog znaka. Kod `long` je k = 1.000.
//!
//! Još tri načina nisu rešenja sa stranice: `chars_push` je prolaz kao
//! `first_group`, ali preko `char` i `String::push`; `branches` je isti taj
//! prolaz nad bajtovima, sa `if` umesto upisa koji se uvek izvrši; a
//! `end_branches` je `from_end` sa takvim `if`.

use leetcode_0482_license_key_formatting::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [(&str, i32); 4] = [("tidy", 4), ("messy", 4), ("ones", 1), ("long", 1_000)];
const ROUNDS: usize = 15;

fn chars_push(s: String, k: i32) -> String {
    let k = k as usize;
    let letters = s.chars().filter(|&c| c != '-').count();
    let mut key = String::with_capacity(letters + letters / k);
    for (i, c) in s.chars().filter(|&c| c != '-').enumerate() {
        if i > 0 && (letters - i).is_multiple_of(k) {
            key.push('-');
        }
        key.push(c.to_ascii_uppercase());
    }
    key
}

fn branches(s: String, k: i32) -> String {
    let k = k as usize;
    let letters = s.bytes().filter(|&c| c != b'-').count();
    if letters == 0 {
        return String::new();
    }
    let mut room = (letters - 1) % k + 1;
    let mut key = Vec::with_capacity(letters + (letters - 1) / k);
    for c in s.bytes().filter(|&c| c != b'-') {
        if room == 0 {
            key.push(b'-');
            room = k;
        }
        key.push(c.to_ascii_uppercase());
        room -= 1;
    }
    String::from_utf8(key).unwrap()
}

fn end_branches(s: String, k: i32) -> String {
    let mut key = Vec::with_capacity(s.len());
    let mut in_group = 0;
    for c in s.bytes().rev().filter(|&c| c != b'-') {
        if in_group == k {
            key.push(b'-');
            in_group = 0;
        }
        key.push(c.to_ascii_uppercase());
        in_group += 1;
    }
    key.reverse();
    String::from_utf8(key).unwrap()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji tekst.
fn measure(solve: Solution, layout: &str, k: i32, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<String> = (0..batch)
                    .map(|_| {
                        (0..n)
                            .map(|i| {
                                let dash = if layout == "tidy" { i % 6 == 5 } else { below(3) == 0 };
                                if dash {
                                    '-'
                                } else {
                                    char::from(b"abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ0123456789"[below(58)])
                                }
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for s in inputs {
                    black_box(solve(black_box(s), black_box(k)));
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
    for (layout, k) in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("chars_push", chars_push as Solution),
                ("branches", branches as Solution),
                ("end_branches", end_branches as Solution),
            ]) {
                for s in ["-", "a", "--ab-c-d-", "abcdefgh"] {
                    let expected = SOLUTIONS[0].1(s.to_string(), k);
                    assert_eq!(solve(s.to_string(), k), expected, "{name}");
                }
                let ns = measure(solve, layout, k, n);
                println!("{layout:<6} n={n:>7}  {name:<15} {ns:>11.1} ns");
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
