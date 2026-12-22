//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0009_palindrome_number --example bench`
//!
//! Ovde je n broj cifara. Jedan poziv traje nekoliko nanosekundi, pa se
//! meri prolaz kroz 4096 različitih brojeva i deli sa njihovim brojem.
//! - `random`: slučajni brojevi, skoro nijedan veći nije palindrom;
//! - `palindromes`: svi brojevi su palindromi, pa nema ranog izlaza.

use leetcode_0009_palindrome_number::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::Instant;

const COUNT: usize = 4096;
const ROUNDS: usize = 15;
const PASSES: usize = 20;

/// Levu polovinu cifara preslika udesno: 1234567 postaje 1234321.
fn mirror(value: u64) -> u64 {
    let mut digits = value.to_string().into_bytes();
    let n = digits.len();
    for i in 0..n / 2 {
        digits[n - 1 - i] = digits[i];
    }
    digits
        .iter()
        .fold(0, |sum, d| sum * 10 + u64::from(d - b'0'))
}

fn numbers(digits: u32, palindromes: bool) -> Vec<i32> {
    let low = if digits == 1 {
        1
    } else {
        10_u64.pow(digits - 1)
    };
    let high = (10_u64.pow(digits) - 1).min(i32::MAX as u64);
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut out = Vec::with_capacity(COUNT);
    while out.len() < COUNT {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        let value = low + state % (high - low + 1);
        let value = if palindromes { mirror(value) } else { value };
        // Preslikan desetocifreni broj može da pređe granicu tipa.
        out.extend(i32::try_from(value));
    }
    out
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, input: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for _ in 0..PASSES {
                for &x in input {
                    black_box(solve(black_box(x)));
                }
            }
            start.elapsed().as_nanos() as f64 / (PASSES * input.len()) as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["palindromes", "random"] {
        let mut rows = Vec::new();
        for n in 1..=10 {
            let input = numbers(n, layout == "palindromes");
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &input);
                println!("{layout:<11} n={n:>2}  {name:<15} {ns:>8.1} ns");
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
