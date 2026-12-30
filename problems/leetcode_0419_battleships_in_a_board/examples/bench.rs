//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0419_battleships_in_a_board --example bench`
//!
//! n je strana kvadratne table, najviše 200, dakle do 40.000 polja:
//! - `random`: nasumično postavljeni brodovi dužine 1 do 5, gusto;
//! - `empty`: nijedan brod;
//! - `rows`: svaki drugi red je jedan dugačak brod;
//! - `columns`: isto to uspravno;
//! - `checker`: šahovska tabla, najviše brodova što može.
//!
//! `branchy` nije na stranici kao rešenje: isto brojanje početaka, ali sa
//! uobičajenim `if`, koji staje čim jedan uslov ne važi.

use leetcode_0419_battleships_in_a_board::{SOLUTIONS, Solver, fleet};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 5, 10, 30, 100, 200];
const ROUNDS: usize = 15;

type Board = Vec<Vec<char>>;

fn branchy(board: Board) -> i32 {
    let mut ships = 0;
    for (r, row) in board.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            let above = r > 0 && board[r - 1][c] == 'X';
            let left = c > 0 && row[c - 1] == 'X';
            if cell == 'X' && !above && !left {
                ships += 1;
            }
        }
    }
    ships
}

fn make(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Board {
    if layout == "random" {
        return fleet(n, n, n * n, 5, below).0;
    }
    let ship = |r: usize, c: usize| match layout {
        "rows" => r.is_multiple_of(2),
        "columns" => c.is_multiple_of(2),
        "checker" => (r + c).is_multiple_of(2),
        _ => false,
    };
    let cell = |r, c| if ship(r, c) { 'X' } else { '.' };
    (0..n)
        .map(|r| (0..n).map(|c| cell(r, c)).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. U grupi su različite nasumične
/// table; ostali rasporedi za datu veličinu imaju samo jednu.
fn measure(solve: Solver, inputs: &[Board]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for board in batch {
                    black_box(solve(black_box(board)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit as u64) as usize
    };
    let mut sections = Vec::new();
    for layout in ["random", "empty", "rows", "columns", "checker"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = 256.min(4 + 40_000 / (n * n));
            let inputs: Vec<_> = (0..count).map(|_| make(layout, n, &mut below)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("branchy", branchy as Solver)])
            {
                let ns = measure(solve, &inputs);
                println!("{layout:<7} n={n:>4}  {name:<18} {ns:>11.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
