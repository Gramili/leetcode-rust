//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0254_factor_combinations --example bench`
//!
//! Na osi je gornja granica za n. Rasporedi: `random` je bilo koji broj
//! između polovine granice i granice, `rich` je pet brojeva iz tog opsega sa
//! najviše rastavljanja, a `prime` pet najvećih prostih, koji ih nemaju.
//! Oslobađanje rezultata se ne meri.

use leetcode_0254_factor_combinations::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const LIMITS: [usize; 7] = [10, 100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000];

/// Medijana po pozivu, u nanosekundama; `next` daje broj za svaki poziv.
fn measure(solve: Solution, slow: bool, mut next: impl FnMut() -> i32) -> f64 {
    let (rounds, least, batch) = if slow { (3, 1, 5) } else { (15, 3, 60) };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(least) {
                let numbers: Vec<i32> = (0..batch).map(|_| next()).collect();
                let mut results = Vec::with_capacity(batch);
                let start = Instant::now();
                for &n in &numbers {
                    results.push(solve(black_box(n)));
                }
                spent += start.elapsed();
                calls += batch;
                black_box(results);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

/// Broj rastavljanja za svaki n do granice, bez samog n.
fn counts(limit: usize) -> Vec<u32> {
    let mut ways = vec![0; limit + 1];
    ways[1] = 1;
    for d in 2..=limit {
        for product in (d..=limit).step_by(d) {
            ways[product] += ways[product / d];
        }
    }
    ways.iter().map(|w: &u32| w.saturating_sub(1)).collect()
}

fn main() {
    let ways = counts(10_000_000);
    let mut sections = Vec::new();
    for layout in ["random", "rich", "prime"] {
        let mut rows = Vec::new();
        for limit in LIMITS {
            let half = limit / 2;
            let mut chosen: Vec<usize> = (half + 1..=limit).collect();
            match layout {
                "rich" => {
                    chosen.sort_by_key(|&n| std::cmp::Reverse(ways[n]));
                    chosen.truncate(5);
                }
                "prime" => {
                    chosen.retain(|&n| ways[n] == 0);
                    chosen.reverse();
                    chosen.truncate(5);
                }
                _ => {}
            }
            println!("{layout:<6} do {limit:>8}: na primer {}", chosen[0]);
            let mut fields = vec![format!("\"n\": {limit}")];
            for (name, solve) in SOLUTIONS {
                let mut state = 0x2545_F491_4F6C_DD1D_u64;
                let next = || {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    chosen[(state >> 20) as usize % chosen.len()] as i32
                };
                let slow = name == "all_factors" && limit > 100_000;
                let ns = measure(solve, slow, next);
                println!("{layout:<6} n={limit:>8}  {name:<14} {ns:>13.1} ns");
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
