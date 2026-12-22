//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0063_unique_paths_2 --example bench`
//!
//! Tabela je n x n. Rasporedi: "few" ima oko n / 4 slučajnih prepreka (velike i zid, vidi `make`), "many"
//! prepreku na svakom petom polju, a "corridor" slobodan hodnik uz levu i
//! donju ivicu, dok su sve ostalo prepreke. Uzimaju se samo tabele čiji
//! odgovor poštuje granicu zadatka (do 2 · 10^9). Vreme pravljenja i
//! oslobađanja ulaza: pravljenje se ne meri, oslobađanje da, isto za sve.

use leetcode_0063_unique_paths_2::{SOLUTIONS, Solver, one_row};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 5, 8, 10, 30, 100];
const ROUNDS: usize = 11;
/// Različitih tabela po merenju, da procesor ne nauči raspored prepreka.
const GRIDS: usize = 64;

type Grid = Vec<Vec<i32>>;

/// Tačan broj puteva sme da bude najviše 2 · 10^9.
fn allowed(grid: &Grid) -> bool {
    let mut ways = vec![0.0; grid[0].len()];
    ways[0] = 1.0;
    for line in grid {
        let mut left = 0.0;
        for (above, &cell) in ways.iter_mut().zip(line) {
            left = if cell == 1 { 0.0 } else { *above + left };
            *above = left;
        }
    }
    ways[ways.len() - 1] <= 2e9
}

fn make(layout: &str, n: usize, random: &mut impl FnMut(usize) -> usize) -> Grid {
    if layout == "corridor" {
        return (0..n)
            .map(|r| (0..n).map(|c| i32::from(c > 0 && r < n - 1)).collect())
            .collect();
    }
    for _ in 0..200 {
        let mut grid = vec![vec![0; n]; n];
        let count = if layout == "few" {
            n / 4 + 1
        } else {
            n * n / 5
        };
        for _ in 0..count {
            grid[random(n)][random(n)] = 1;
        }
        grid[0][0] = 0;
        grid[n - 1][n - 1] = 0;
        if allowed(&grid) {
            return grid;
        }
        // Za velike tabele sa malo prepreka odgovor je ogroman. Zid sa
        // jednim prolazom uz levu ivicu ga vraća u granicu zadatka.
        grid[n - 3][3..].fill(1);
        for row in &mut grid[n - 3..] {
            row[..3].fill(0);
        }
        if allowed(&grid) {
            return grid;
        }
    }
    // Poslednja mogućnost: prolaz samo kroz prvu kolonu.
    let mut grid = vec![vec![0; n]; n];
    grid[n - 3][1..].fill(1);
    grid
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
    let mut seed = 20_261_213_u64;
    let mut random = move |limit: usize| {
        seed = seed * 48_271 % 2_147_483_647;
        seed as usize % limit
    };
    let mut sections = Vec::new();
    for layout in ["few", "many", "corridor"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = if n > 50 { GRIDS / 4 } else { GRIDS };
            let grids: Vec<Grid> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            // Koliko puteva gruba sila mora da prođe, bar približno.
            let most = grids
                .iter()
                .map(|g| one_row::unique_paths_with_obstacles(g.clone()))
                .max();
            assert!(grids.iter().all(allowed), "{layout} {n}");
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let slow = match name {
                    "brute_force" => layout != "corridor" && n > 10,
                    "around_obstacles" => layout != "few" && n > 30,
                    _ => false,
                };
                if slow {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &grids);
                println!("{layout:<9} n={n:>4} {most:?} {name:<17} {ns:>13.1} ns");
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
