//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0120_triangle --example bench`
//!
//! Trougao ima n redova. Rasporedi: "random" ima brojeve od -10000 do 10000,
//! a u "left" brojevi rastu nadesno, pa je levi izbor uvek bolji i svako
//! poređenje se završi isto. Pravljenje ulaza se ne meri, a oslobađanje da,
//! isto za sva rešenja.

use leetcode_0120_triangle::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [2, 5, 10, 20, 50, 100, 200];
const ROUNDS: usize = 11;

type Triangle = Vec<Vec<i32>>;

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solver, triangles: &[Triangle]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_usize);
            while spent < Duration::from_millis(8) {
                let batch = triangles.to_vec();
                let start = Instant::now();
                for triangle in batch {
                    black_box(solve(black_box(triangle)));
                }
                spent += start.elapsed();
                calls += triangles.len();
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
    for layout in ["random", "left"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Različiti trouglovi u svakom pozivu; velikih manje, da ostanu u kešu.
            let count = (40_000 / (n * n)).clamp(4, 256);
            let triangles: Vec<Triangle> = (0..count)
                .map(|_| {
                    let mut cell = |c: usize| match layout {
                        "random" => random(20_001) - 10_000,
                        _ => 40 * c as i32 + random(40),
                    };
                    (1..=n)
                        .map(|length| (0..length).map(&mut cell).collect())
                        .collect()
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 20 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow = name == "brute_force" && n == 20;
                let ns = measure(solve, &triangles[..if slow { 1 } else { count }]);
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
