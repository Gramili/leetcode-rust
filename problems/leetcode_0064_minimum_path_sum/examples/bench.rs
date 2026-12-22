//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0064_minimum_path_sum --example bench`
//!
//! Tabela je n x n. Rasporedi: "random" ima cene od 0 do 200, "small" od 0
//! do 3 (mnogo jednakih zbirova), a "edge" ima jeftinu ivicu i skupu
//! unutrašnjost, pa Dajkstrin algoritam obiđe malo polja. Pravljenje ulaza se
//! ne meri, a oslobađanje da, isto za sva rešenja.

use leetcode_0064_minimum_path_sum::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [2, 5, 10, 30, 100, 200];
const ROUNDS: usize = 15;

type Grid = Vec<Vec<i32>>;

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, grids: &[Grid]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(4) {
                let batch = grids.to_vec();
                let start = Instant::now();
                for grid in batch {
                    black_box(solve(black_box(grid)));
                }
                spent += start.elapsed();
                calls += grids.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut seed = 20_261_213_u64;
    let mut random = move |limit: u64| {
        seed = seed * 48_271 % 2_147_483_647;
        (seed % limit) as i32
    };
    let mut sections = Vec::new();
    for layout in ["random", "small", "edge"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Različite tabele u svakom pozivu; velikih manje, da ostanu u kešu.
            let count = (20_000 / (n * n)).clamp(4, 256);
            let grids: Vec<Grid> = (0..count)
                .map(|_| {
                    let mut cell = |r: usize, c: usize| match layout {
                        "random" => random(201),
                        "small" => random(4),
                        _ if c == 0 || r == n - 1 => random(2),
                        _ => 100 + random(101),
                    };
                    (0..n)
                        .map(|r| (0..n).map(|c| cell(r, c)).collect())
                        .collect()
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 10 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &grids);
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>13.1} ns");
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
