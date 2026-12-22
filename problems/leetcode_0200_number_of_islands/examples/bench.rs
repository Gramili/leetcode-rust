//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0200_number_of_islands --example bench`
//!
//! n je strana kvadratne mreže; zadatak dozvoljava do 300. Četiri oblika:
//! - `random`: nasumično, 60 % kopna, mnogo krivudavih ostrva;
//! - `land`: sve kopno, jedno ostrvo;
//! - `comb`: češalj, zupci spojeni tek u poslednjem redu;
//! - `checker`: šahovska tabla, najviše ostrva.

use leetcode_0200_number_of_islands::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 300];
const ROUNDS: usize = 15;

type Grid = Vec<Vec<char>>;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Grid {
    let mut grid = vec![vec!['0'; n]; n];
    for (r, row) in grid.iter_mut().enumerate() {
        for (c, cell) in row.iter_mut().enumerate() {
            let land = match layout {
                "random" => random.below(10) < 6,
                "comb" => c % 2 == 0 || r + 1 == n,
                "checker" => (r + c) % 2 == 0,
                _ => true,
            };
            if land {
                *cell = '1';
            }
        }
    }
    grid
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik mreže, pa
/// se kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solver, grids: &[Grid]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(8) {
                let batch = grids.to_vec();
                let start = Instant::now();
                for grid in batch {
                    black_box(solve(black_box(grid)));
                }
                spent += start.elapsed();
                calls += grids.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "land", "comb", "checker"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiju nasumičnu mrežu, da
            // procesor ne bi naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 200_000 / (n * n));
            let grids: Vec<Grid> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &grids);
                println!("{layout:<8} n={n:>4}  {name:<11} {ns:>12.1} ns");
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
