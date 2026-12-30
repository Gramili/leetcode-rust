//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0390_elimination_game --example bench`
//!
//! n je gornja granica (zadatak dozvoljava do milijardu). Svaki poziv dobija
//! drugačije n, od polovine do navedenog, pa se ni broj prolaza ne zna
//! unapred. Sat se čita oko cele serije.
//!
//! `empty` nije rešenje: vraća n, i pokazuje koliko košta samo merenje.

use leetcode_0390_elimination_game::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [1, 10, 100, 1_000, 10_000, 1_000_000, 1_000_000_000];
const ROUNDS: usize = 15;

fn empty(n: i32) -> i32 {
    n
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
        let inputs: Vec<i32> = (0..batch).map(|_| n - below(n / 2 + 1)).collect();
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
        for (name, solve) in SOLUTIONS.into_iter().chain([("empty", empty as Solution)]) {
            // Spisak od milijardu brojeva je 4 GB.
            if n > 1_000_000 && name == "remove_from_list" {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(solve, n);
            println!("n={n:>10}  {name:<17} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let json = format!("{{\n  \"game\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, json).expect("upis bench.json");
    println!("-> {path}");
}
