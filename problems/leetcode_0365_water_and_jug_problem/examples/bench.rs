//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0365_water_and_jug_problem --example bench`
//!
//! n je najveća zapremina suda; oba suda su slučajna, od n / 2 do n, i
//! svaki poziv dobija druge. Rasporedi: `coprime` su sudovi bez zajedničkog
//! delioca i slučajan cilj (odgovor je uvek da), `even` su parni sudovi i
//! neparan cilj (odgovor je uvek ne, i pretraga prođe sve), a `first` ima
//! cilj jednak prvom sudu, pa je dovoljno jedno punjenje.
//!
//! `binary_gcd` nije rešenje sa stranice: isto pravilo, a delilac se računa
//! bez deljenja, oduzimanjem i pomeranjem.

use leetcode_0365_water_and_jug_problem::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::Instant;

const SIZES: [i32; 5] = [10, 100, 1_000, 10_000, 100_000];
const CALLS: usize = 4_096;
const ROUNDS: usize = 15;

fn gcd(a: i32, b: i32) -> i32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

fn binary_gcd(x: i32, y: i32, target: i32) -> bool {
    if target == 0 {
        return true;
    }
    if target > x + y {
        return false;
    }
    let (mut a, mut b) = (x, y);
    if a == 0 || b == 0 {
        return target % (a | b) == 0;
    }
    let shift = (a | b).trailing_zeros();
    a >>= a.trailing_zeros();
    while b != 0 {
        b >>= b.trailing_zeros();
        (a, b) = (a.min(b), (a - b).abs());
    }
    target % (a << shift) == 0
}

fn inputs(layout: &str, size: i32) -> Vec<(i32, i32, i32)> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 11) % limit as u64) as i32
    };
    (0..CALLS)
        .map(|_| {
            loop {
                let x = size / 2 + below(size / 2 + 1);
                let y = size / 2 + below(size / 2 + 1);
                match layout {
                    "even" if x % 2 == 0 && y % 2 == 0 => {
                        return (x, y, 1 + 2 * below((x + y) / 2));
                    }
                    "coprime" if gcd(x, y) == 1 => return (x, y, 1 + below(x + y)),
                    "first" => return (x, y, x),
                    _ => {}
                }
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko celog kruga.
fn measure(solve: Solution, inputs: &[(i32, i32, i32)]) -> f64 {
    // Za spora rešenja je dovoljan deo ulaza.
    let start = Instant::now();
    for &(x, y, target) in &inputs[..8] {
        black_box(solve(black_box(x), black_box(y), black_box(target)));
    }
    let once = start.elapsed().as_nanos().max(8) as usize / 8;
    let used = &inputs[..(20_000_000 / once).clamp(8, CALLS)];
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for &(x, y, target) in used {
                black_box(solve(black_box(x), black_box(y), black_box(target)));
            }
            start.elapsed().as_nanos() as f64 / used.len() as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["coprime", "even", "first"] {
        let mut rows = Vec::new();
        for size in SIZES {
            let inputs = inputs(layout, size);
            let mut fields = vec![format!("\"n\": {size}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("binary_gcd", binary_gcd as Solution)])
            {
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={size:>7}  {name:<15} {ns:>13.1} ns");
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
