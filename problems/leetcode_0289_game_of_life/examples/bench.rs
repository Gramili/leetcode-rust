//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0289_game_of_life --example bench`
//!
//! n je strana kvadratne table; zadatak dozvoljava do 25. Rasporedi:
//! - `random`: nasumično, 35 % živih;
//! - `glider`: jedna jedrilica, pet živih polja na slučajnom mestu. Veličina
//!   1.000 je van zadatka i pokazuje retku tablu; tu `bit_rows` ne može.

use leetcode_0289_game_of_life::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;

type Board = Vec<Vec<i32>>;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Board {
    let mut board = vec![vec![0; n]; n];
    if layout == "glider" {
        let (r, c) = (random.below(n - 2), random.below(n - 2));
        for (y, x) in [(0, 1), (1, 2), (2, 0), (2, 1), (2, 2)] {
            board[r + y][c + x] = 1;
        }
    } else {
        for cell in board.iter_mut().flatten() {
            *cell = i32::from(random.below(100) < 35);
        }
    }
    board
}

/// Medijana po pozivu, u nanosekundama. Svaka tabla u krugu je drugačija,
/// a kopije se prave i brišu van merenja.
fn measure(solve: Solver, boards: &[Board]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) {
                let mut batch = boards.to_vec();
                let start = Instant::now();
                for board in &mut batch {
                    solve(black_box(board));
                }
                spent += start.elapsed();
                calls += boards.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for (layout, sizes) in [
        ("random", &[5, 10, 25][..]),
        ("glider", &[5, 10, 25, 1_000][..]),
    ] {
        let mut rows = Vec::new();
        for &n in sizes {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 100_000 / (n * n));
            let boards: Vec<Board> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Red staje u jedan u32.
                if name == "bit_rows" && n > 32 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &boards);
                println!("{layout:<7} n={n:>5}  {name:<11} {ns:>13.1} ns");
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
