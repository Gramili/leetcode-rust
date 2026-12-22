//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0036_valid_sudoku --example bench`
//!
//! Dva rasporeda ulaza, gde je n broj upisanih cifara:
//! - `valid`: ispravna tabla, pa se pregledaju sva polja;
//! - `broken`: ista takva tabla, ali se jedna cifra ponavlja u svom redu,
//!   koloni ili kvadratu, pa se može stati ranije.
//!
//! Svako merenje ide kroz 256 različitih tabli, da procesor ne nauči napamet
//! gde su prazna polja.

use leetcode_0036_valid_sudoku::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 20, 30, 40, 60, 80];
const BOARDS: usize = 256;
const ROUNDS: usize = 15;

type Board = Vec<Vec<char>>;

struct Rng(u64);

impl Rng {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 33) % limit as u64) as usize
    }

    fn shuffle<T>(&mut self, items: &mut [T]) {
        for i in (1..items.len()).rev() {
            items.swap(i, self.below(i + 1));
        }
    }

    /// Redosled redova (ili kolona) koji čuva pravila: mešaju se tri trake,
    /// pa redovi unutar svake od njih.
    fn lines(&mut self) -> Vec<usize> {
        let mut bands = [0, 1, 2];
        self.shuffle(&mut bands);
        bands
            .iter()
            .flat_map(|band| {
                let mut lines = [band * 3, band * 3 + 1, band * 3 + 2];
                self.shuffle(&mut lines);
                lines
            })
            .collect()
    }
}

fn boards(layout: &str, filled: usize) -> Vec<Board> {
    let mut rng = Rng(0x2545_F491_4F6C_DD1D);
    (0..BOARDS)
        .map(|_| {
            let (rows, cols) = (rng.lines(), rng.lines());
            let mut digits: Vec<u8> = (b'1'..=b'9').collect();
            rng.shuffle(&mut digits);
            let digit = |r: usize, c: usize| digits[(rows[r] * 3 + rows[r] / 3 + cols[c]) % 9];

            let mut cells: Vec<usize> = (0..81).collect();
            rng.shuffle(&mut cells);
            let mut board = vec![vec!['.'; 9]; 9];
            for at in &cells[..filled] {
                board[at / 9][at % 9] = char::from(digit(at / 9, at % 9));
            }
            if layout == "broken" {
                // Upisana cifra se prepiše na drugo upisano polje iste celine.
                let pairs: Vec<(usize, usize)> = cells[..filled]
                    .iter()
                    .flat_map(|&a| cells[..filled].iter().map(move |&b| (a, b)))
                    .filter(|&(a, b)| {
                        let square = (a / 27, a % 9 / 3) == (b / 27, b % 9 / 3);
                        a != b && (a / 9 == b / 9 || a % 9 == b % 9 || square)
                    })
                    .collect();
                let (from, to) = pairs[rng.below(pairs.len())];
                board[to / 9][to % 9] = board[from / 9][from % 9];
            }
            board
        })
        .collect()
}

/// Medijana po tabli, u nanosekundama. Kopiranje table se ne meri, a njeno
/// oslobađanje je deo svakog rešenja, jer je funkcija prima u vlasništvo.
fn measure(solve: Solver, boards: &[Board]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch = boards.to_vec();
                let start = Instant::now();
                for board in batch {
                    black_box(solve(black_box(board)));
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
    for layout in ["valid", "broken"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let boards = boards(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let expected = layout == "valid";
                assert!(boards.iter().all(|b| solve(b.clone()) == expected));
                let ns = measure(solve, &boards);
                println!("{layout:<7} n={n:>3}  {name:<14} {ns:>10.1} ns");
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
