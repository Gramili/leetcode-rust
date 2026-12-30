//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0357_count_numbers_with_unique_digits --example bench`
//!
//! n je jedini ulaz, pa rasporeda nema. Zadatak dozvoljava i n = 0, ali
//! grafikon ima logaritamsku osu, pa se ono meri i ispisuje, a ne upisuje.

use leetcode_0357_count_numbers_with_unique_digits::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele grupe.
fn measure(name: &str, solve: Solution, n: i32) -> f64 {
    let (group, rounds) = match (name, n) {
        ("by_length", _) => (10_000, 15),
        ("brute_force", 8) => (1, 3), // po sto miliona brojeva
        (_, ..=2) => (1_000, 15),
        (_, ..=4) => (10, 15),
        _ => (1, 15),
    };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                for _ in 0..group {
                    black_box(solve(black_box(n)));
                }
                spent += start.elapsed();
                calls += group;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in 0..=8 {
        let mut answers = SOLUTIONS.map(|(_, solve)| solve(n));
        answers.sort_unstable();
        assert_eq!(answers[0], answers[2], "rešenja se razlikuju za n = {n}");

        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = measure(name, solve, n);
            println!("n={n}  {name:<12} {ns:>15.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        if n > 0 {
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"all\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
