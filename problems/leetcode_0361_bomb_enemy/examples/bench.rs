//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0361_bomb_enemy --example bench`
//!
//! n je strana kvadratne table; zadatak dozvoljava do 500. Četiri oblika:
//! - `mixed`: svako peto polje je zid, a od ostalih je trećina `E`;
//! - `open`: nema zidova, trećina je `E`;
//! - `walls`: polovina su zidovi, pa su deonice kratke;
//! - `full`: sve je `E` osim po jednog praznog polja u svakom redu.

use leetcode_0361_bomb_enemy::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [5, 10, 30, 100, 500];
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
    let walls = match layout {
        "mixed" => 20,
        "walls" => 50,
        _ => 0,
    };
    let mut row = || -> Vec<char> {
        if layout == "full" {
            let mut row = vec!['E'; n];
            row[random.below(n)] = '0';
            return row;
        }
        let mut cell = || match (random.below(100) < walls, random.below(3)) {
            (true, _) => 'W',
            (_, 0) => 'E',
            _ => '0',
        };
        (0..n).map(|_| cell()).collect()
    };
    (0..n).map(|_| row()).collect()
}

/// Medijana po pozivu, u nanosekundama. Rešenje postaje vlasnik table, pa se
/// kopije prave van merenja, a njihovo brisanje je svima u merenju.
fn measure(solve: Solution, grids: &[Grid]) -> f64 {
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
    for layout in ["mixed", "open", "walls", "full"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiju tablu, da procesor ne bi
            // naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 512.min(1 + 200_000 / (n * n));
            let grids: Vec<Grid> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Bez zidova gruba sila na 500 × 500 traje oko sekunde, pa joj
                // je dovoljna jedna tabla.
                let slow = name == "brute_force" && n >= 100;
                let ns = measure(solve, if slow { &grids[..1] } else { &grids });
                println!("{layout:<6} n={n:>4}  {name:<12} {ns:>14.1} ns");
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
