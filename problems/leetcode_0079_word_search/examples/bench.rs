//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0079_word_search --example bench`
//!
//! Tabla je uvek 6 × 6, najveća dozvoljena, a n je dužina reči:
//! - `planted`: nasumična slova od A do F, a reč je pročitana sa table, pa
//!   sigurno postoji;
//! - `corner`: sve su A, samo je B u uglu, a traži se AA…AB;
//! - `ends`: C u jednom uglu, B blizu suprotnog, ostalo A, a reč CA…AB ima
//!   dužinu sa kojom put između njih ne postoji.
//!
//! U poslednja dva rasporeda je na nekoliko nasumičnih polja drugo slovo,
//! da svaki poziv dobije drugačiju tablu.

use leetcode_0079_word_search::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 5, 7, 9, 11, 13, 15];
const ROUNDS: usize = 9;
const BOARDS: usize = 500;
const SIDE: usize = 6;

type Input = (Vec<Vec<char>>, String);

fn input(layout: &str, n: usize, state: &mut u64) -> Input {
    let mut next = |limit: usize| {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 33) % limit as u64) as usize
    };
    if layout == "planted" {
        let board: Vec<Vec<char>> = (0..SIDE)
            .map(|_| (0..SIDE).map(|_| b"ABCDEF"[next(6)] as char).collect())
            .collect();
        // Nasumičan put; ako zaluta u ćorsokak, kreće ponovo.
        loop {
            let mut path = vec![(next(SIDE), next(SIDE))];
            for _ in 0..200 {
                if path.len() == n {
                    let word = path.iter().map(|&(r, c)| board[r][c]).collect();
                    return (board, word);
                }
                let (r, c) = path[path.len() - 1];
                let step = [
                    (r, c + 1),
                    (r + 1, c),
                    (r, c.wrapping_sub(1)),
                    (r.wrapping_sub(1), c),
                ][next(4)];
                if step.0 < SIDE && step.1 < SIDE && !path.contains(&step) {
                    path.push(step);
                }
            }
        }
    }
    let mut board = vec![vec!['A'; SIDE]; SIDE];
    for _ in 0..3 {
        board[next(SIDE)][next(SIDE)] = 'X';
    }
    board[SIDE - 1][SIDE - 1] = 'B';
    if layout == "corner" {
        return (board, format!("{}B", "A".repeat(n - 1)));
    }
    // Od ugla (0, 0) do polja (5, 4) svaki put prolazi paran broj polja, a
    // n je uvek neparno: takva reč ne postoji.
    (board[0][0], board[SIDE - 1][SIDE - 2]) = ('C', 'B');
    board[SIDE - 1][SIDE - 1] = 'A';
    (board, format!("C{}B", "A".repeat(n - 2)))
}

/// Medijana po pozivu, u nanosekundama. Svako rešenje dobija istih `BOARDS`
/// tabli, jer vreme jako zavisi od toga gde su smetnje. Pravljenje ulaza se
/// ne meri.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let inputs: Vec<Input> = (0..BOARDS).map(|_| input(layout, n, &mut state)).collect();
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(15) {
                let batch = inputs.clone();
                let start = Instant::now();
                for (board, word) in batch {
                    black_box(solve(black_box(board), black_box(word)));
                }
                spent += start.elapsed();
                calls += BOARDS;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["planted", "corner", "ends"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>3}  {name:<16} {ns:>13.1} ns");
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
