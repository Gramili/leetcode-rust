//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0005_longest_palindrome --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina teksta:
//! - `random`: nasumična mala slova, palindromi su kratki;
//! - `halves`: aaa…bc…aaa, razlika se nalazi tek duboko u prozoru;
//! - `same`: jedno isto slovo, ceo tekst je palindrom.

use leetcode_0005_longest_palindrome::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 300, 1_000, 3_000];
const ROUNDS: usize = 15;
/// Iznad ovoga gruba sila predugo traje.
const BRUTE_FORCE_LIMIT: usize = 1_000;

fn text(layout: &str, n: usize) -> String {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    match layout {
        "random" => (0..n)
            .map(|_| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                char::from(b'a' + (state % 26) as u8)
            })
            .collect(),
        "halves" => {
            let side = "a".repeat((n - 2) / 2);
            format!("{side}bc{side}")
        }
        _ => "a".repeat(n),
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere. Kratki pozivi se mere u grupi, jer bi inače samo
/// čitanje sata trajalo duže od njih.
fn measure(solve: Solver, input: &str) -> f64 {
    let copy = || input.to_string();
    let start = Instant::now();
    let owned = copy();
    black_box(solve(black_box(owned)));
    let size = if start.elapsed() > Duration::from_micros(200) {
        1
    } else {
        256
    };

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| copy()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for owned in batch {
                    results.push(solve(black_box(owned)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "halves", "same"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let input = text(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &input);
                println!("{layout:<8} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
