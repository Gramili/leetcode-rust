//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0319_bulb_switcher --example bench`
//!
//! n je broj sijalica (zadatak dozvoljava do milijardu). Svaki poziv dobija
//! drugačije n, do 10 % manje od navedenog.
//!
//! `isqrt` nije rešenje sa stranice: celobrojni koren iz biblioteke.

use leetcode_0319_bulb_switcher::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 6] = [10, 100, 1_000, 10_000, 1_000_000, 1_000_000_000];
const ROUNDS: usize = 15;

fn isqrt(n: i32) -> i32 {
    n.isqrt()
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: i32) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as i32
    };
    let mut batch = 1;
    let mut samples = Vec::new();
    while samples.len() < ROUNDS {
        let inputs: Vec<i32> = (0..batch).map(|_| n - below(n / 10 + 1)).collect();
        let start = Instant::now();
        for &n in &inputs {
            black_box(solve(black_box(n)));
        }
        let spent = start.elapsed();
        // serija se prvo povećava, dok ne traje bar 2 ms
        if spent < Duration::from_millis(2) {
            batch *= 2;
            continue;
        }
        samples.push(spent.as_nanos() as f64 / batch as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain([("isqrt", isqrt as Solution)]) {
            // Niz od milijardu polja je 1 GB, a delioci bi trajali satima.
            if n > 1_000_000 && ["simulation", "divisor_parity"].contains(&name) {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(solve, n);
            println!("n={n:>10}  {name:<14} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let json = format!("{{\n  \"bulbs\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, json).expect("upis bench.json");
    println!("-> {path}");
}
