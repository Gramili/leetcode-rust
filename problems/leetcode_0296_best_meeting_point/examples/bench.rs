//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0296_best_meeting_point --example bench`
//!
//! n je strana kvadratne tabele (zadatak dozvoljava do 200). Rasporedi:
//! `few` ima dve kuće, `tenth` kuću na svakom desetom polju u proseku, a
//! `half` na svakom drugom.
//!
//! `sorting` nije rešenje sa stranice: to je `medians` koji oba spiska
//! uredi, umesto da samo nađe srednji.

use leetcode_0296_best_meeting_point::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIDES: [usize; 5] = [5, 10, 50, 100, 200];
const ROUNDS: usize = 15;

fn sorting(grid: Vec<Vec<i32>>) -> i32 {
    let (mut rows, mut cols) = (Vec::new(), Vec::new());
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == 1 {
                rows.push(r as i32);
                cols.push(c as i32);
            }
        }
    }
    cols.sort_unstable();
    let far = |places: &[i32]| -> i32 {
        let median = places[places.len() / 2];
        places.iter().map(|p| (p - median).abs()).sum()
    };
    far(&rows) + far(&cols)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiju tabelu.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut grid = move || {
        let mut grid = vec![vec![0; n]; n];
        let one_in = match layout {
            "few" => usize::MAX,
            "tenth" => 10,
            _ => 2,
        };
        for cell in grid.iter_mut().flatten() {
            *cell = i32::from(below(one_in) == 0);
        }
        // Bar dve kuće, na različitim polovinama tabele.
        grid[below(n / 2)][below(n)] = 1;
        grid[n / 2 + below(n - n / 2)][below(n)] = 1;
        grid
    };
    let batch = (40_000 / (n * n)).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<_> = (0..batch).map(|_| grid()).collect();
                let start = Instant::now();
                for grid in inputs {
                    black_box(solve(black_box(grid)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["few", "tenth", "half"] {
        let mut rows = Vec::new();
        for n in SIDES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("sorting", sorting as Solution)])
            {
                // Gruba sila na velikoj tabeli traje dugo, pa ima manje krugova.
                let slow = name == "every_cell" && n >= 100;
                let ns = measure(solve, layout, n, if slow { 5 } else { ROUNDS });
                println!("{layout:<6} n={n:>4}  {name:<12} {ns:>13.1} ns");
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
