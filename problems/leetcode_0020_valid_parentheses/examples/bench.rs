//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0020_valid_parentheses --example bench`
//!
//! Tri rasporeda ulaza, svi ispravni, gde je n broj znakova:
//! - `nested`: ((())), dubina je n / 2;
//! - `flat`: ()()(), dubina je uvek 1;
//! - `mixed`: nasumične vrste i nasumična dubina.

use leetcode_0020_valid_parentheses::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

fn text(layout: &str, n: usize) -> String {
    let half = n / 2;
    match layout {
        "flat" => "()".repeat(half),
        "nested" => format!("{}{}", "(".repeat(half), ")".repeat(half)),
        _ => {
            let mut state = 0x2545_F491_4F6C_DD1D_u64;
            let (mut out, mut open) = (String::new(), Vec::new());
            for left in (1..=n).rev() {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                // Zatvori ako mora (ostalo je taman toliko mesta) ili ako
                // tako ispadne; inače otvori novu, nasumične vrste.
                if open.len() == left || (!open.is_empty() && state.is_multiple_of(2)) {
                    out.push(open.pop().unwrap());
                } else {
                    let (a, b) = [('(', ')'), ('[', ']'), ('{', '}')][(state >> 8) as usize % 3];
                    out.push(a);
                    open.push(b);
                }
            }
            out
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza se ne meri, a
/// njegovo oslobađanje jeste deo rešenja, isto kod svih.
fn measure(solve: Solver, s: &str) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) {
                let batch: Vec<String> = (0..256.min(1 + 20_000 / s.len()))
                    .map(|_| s.to_string())
                    .collect();
                calls += batch.len() as u32;
                let start = Instant::now();
                for input in batch {
                    black_box(solve(black_box(input)));
                }
                spent += start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["nested", "flat", "mixed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let s = text(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                assert!(solve(s.clone()), "{name}: ulaz mora da bude ispravan");
                let ns = measure(solve, &s);
                println!("{layout:<7} n={n:>6}  {name:<13} {ns:>13.1} ns");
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
