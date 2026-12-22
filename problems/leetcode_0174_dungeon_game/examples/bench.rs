//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0174_dungeon_game --example bench`
//!
//! Mreža je n x n (zadatak dozvoljava do 200). Rasporedi:
//! - `random`: vrednosti od −1000 do 1000;
//! - `demons`: od −1000 do 200, pa je odgovor veliki;
//! - `small`: od −3 do 3, mnogo jednakih zbirova;
//! - `shafts`: zidovi sa prolazima, ulaz napravljen protiv `pareto_forward`.
//!
//! Pravljenje ulaza se ne meri, a oslobađanje da, isto za sva rešenja.

use leetcode_0174_dungeon_game::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [2, 5, 10, 30, 100, 200];
const ROUNDS: usize = 15;

type Grid = Vec<Vec<i32>>;

/// Prvi red polako troši zdravlje, a svaka druga kolona je prolaz naniže sa
/// nagradom, tim većom što je prolaz dalji. Između su zidovi od −1000. U
/// donjoj polovini su nule: tu se sastaju svi prolazi, i svaki je dalji
/// skuplji u najnižoj tački, a bolji u zbiru. Nijedan ne sme da se odbaci.
fn shafts(n: usize, shift: i32) -> Grid {
    let cell = |r: usize, c: usize| match (r, c % 2) {
        (0, _) => -1,
        _ if r >= n / 2 && r > 1 => 0,
        (1, 0) => (3 * c as i32 + shift).min(1000),
        (_, 0) => 0,
        _ => -1000,
    };
    (0..n)
        .map(|r| (0..n).map(|c| cell(r, c)).collect())
        .collect()
}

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
    let mut seed = 20_261_219_u64;
    let mut random = move |low: i32, high: i32| {
        seed = seed * 48_271 % 2_147_483_647;
        low + (seed % (high - low + 1) as u64) as i32
    };
    let mut sections = Vec::new();
    for (layout, low, high) in [
        ("random", -1000, 1000),
        ("demons", -1000, 200),
        ("small", -3, 3),
        ("shafts", 0, 9),
    ] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Različite mreže u svakom pozivu; velikih manje, da ostanu u kešu.
            let count = (20_000 / (n * n)).clamp(4, 256);
            let grids: Vec<Grid> = (0..count)
                .map(|_| {
                    if layout == "shafts" {
                        return shafts(n, random(low, high));
                    }
                    (0..n)
                        .map(|_| (0..n).map(|_| random(low, high)).collect())
                        .collect()
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &grids);
                println!("{layout:<7} n={n:>4}  {name:<15} {ns:>13.1} ns");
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
