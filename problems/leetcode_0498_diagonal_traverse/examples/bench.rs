//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0498_diagonal_traverse --example bench`
//!
//! Na osi je broj polja. Zadatak dozvoljava 10.000, a veće tabele su tu da
//! se vidi raspored u memoriji. Rasporedi: `square` je kvadrat, `wide` ima
//! četiri reda, a `tall` četiri kolone.
//!
//! Način koji nije rešenje sa stranice: `row_order` čita red po red, a
//! svaki broj upiše pravo na njegovo mesto u odgovoru.

use leetcode_0498_diagonal_traverse::{SOLUTIONS, Solution, diagonal_bounds};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [100, 1_024, 10_000, 102_400, 1_000_000];
const ROUNDS: usize = 11;
const EXTRA: [(&str, Solution); 1] = [("row_order", row_order)];

fn row_order(mat: Vec<Vec<i32>>) -> Vec<i32> {
    let (rows, cols) = (mat.len(), mat[0].len());
    let mut order = vec![0; rows * cols];
    // mesto na kom počinje svaka dijagonala
    let mut starts = Vec::with_capacity(rows + cols - 1);
    let mut total = 0;
    for sum in 0..rows + cols - 1 {
        starts.push(total);
        total += sum.min(rows - 1) + 1 - sum.saturating_sub(cols - 1);
    }
    for (r, row) in mat.iter().enumerate() {
        for (c, &value) in row.iter().enumerate() {
            let sum = r + c;
            let inside = if sum % 2 == 0 {
                sum.min(rows - 1) - r
            } else {
                r - sum.saturating_sub(cols - 1)
            };
            order[starts[sum] + inside] = value;
        }
    }
    order
}

fn input(layout: &str, n: usize) -> Vec<Vec<i32>> {
    let rows = match layout {
        "square" => (n as f64).sqrt() as usize,
        "wide" => 4,
        _ => n / 4,
    };
    let cols = n / rows;
    (0..rows)
        .map(|r| (0..cols).map(|c| (r * cols + c) as i32).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Vreme ne zavisi od brojeva.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let batch = (200_000 / n).clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<_> = (0..batch).map(|_| input(layout, n)).collect();
                let start = Instant::now();
                for given in inputs {
                    black_box(solve(black_box(given)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    for rows in 1..=12 {
        for cols in 1..=12 {
            let mat = vec![(0..cols).collect::<Vec<i32>>(); rows];
            assert_eq!(
                row_order(mat.clone()),
                diagonal_bounds::find_diagonal_order(mat)
            );
        }
    }

    let mut sections = Vec::new();
    for layout in ["square", "wide", "tall"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(EXTRA) {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>8}  {name:<16} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
