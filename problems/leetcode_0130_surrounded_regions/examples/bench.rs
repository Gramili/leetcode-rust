//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0130_surrounded_regions --example bench`
//!
//! Tabla n × n, tri rasporeda:
//! - `random`: svako polje je O sa verovatnoćom 1/2;
//! - `all_o`: sve je O, pa je sve povezano sa ivicom i sve se obilazi;
//! - `snake`: jedna vijugava staza od ivice, ostalo X. Najgore za
//!   ponovljene prolaze, jer svako skretanje traži nov prolaz.
//!
//! Zadatak dozvoljava do 200 × 200.

use leetcode_0130_surrounded_regions::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [&str; 3] = ["random", "all_o", "snake"];
const SIZES: [usize; 5] = [5, 10, 30, 100, 200];
const POOL: u64 = 8;
const ROUNDS: usize = 15;

fn input(layout: &str, n: usize, seed: u64) -> Vec<Vec<char>> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    };
    match layout {
        "random" => (0..n)
            .map(|_| {
                (0..n)
                    .map(|_| if next() % 2 == 0 { 'O' } else { 'X' })
                    .collect()
            })
            .collect(),
        "all_o" => vec![vec!['O'; n]; n],
        _ => {
            // Neparni redovi su hodnici, a parni imaju jedan prolaz,
            // naizmenično desno i levo. Ulaz je u levom zidu prvog reda.
            let mut board = vec![vec!['X'; n]; n];
            for (r, row) in board.iter_mut().enumerate().take(n - 1).skip(1) {
                if r % 2 == 1 {
                    row[1..n - 1].fill('O');
                } else if r % 4 == 2 {
                    row[n - 2] = 'O';
                } else {
                    row[1] = 'O';
                }
            }
            board[1][0] = 'O';
            board
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Kopiranje table se ne meri.
fn measure(solve: Solver, pool: &[Vec<Vec<char>>], n: usize) -> f64 {
    let size = 64.min(1 + 40_000 / (n * n));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(20) {
                let mut batch: Vec<Vec<Vec<char>>> =
                    (0..size).map(|k| pool[k % pool.len()].clone()).collect();
                let start = Instant::now();
                for board in batch.iter_mut() {
                    solve(black_box(board));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(batch);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let pool: Vec<Vec<Vec<char>>> = (0..POOL).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &pool, n);
                println!("{layout:<7} n={n:>4}  {name:<16} {ns:>13.1} ns");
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
