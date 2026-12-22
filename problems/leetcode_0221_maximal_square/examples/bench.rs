//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0221_maximal_square --example bench`
//!
//! n je strana kvadratne mreže; zadatak dozvoljava do 300. Četiri oblika:
//! - `random`: svako polje je jedinica sa verovatnoćom 1/2;
//! - `dense`: nula je u proseku svako dvestoto polje;
//! - `full`: same jedinice;
//! - `empty`: same nule.

use leetcode_0221_maximal_square::{SOLUTIONS, Solver};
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
    let mut cell = || match layout {
        "random" => ['0', '1'][random.below(2)],
        "dense" if random.below(200) == 0 => '0',
        "empty" => '0',
        _ => '1',
    };
    (0..n).map(|_| (0..n).map(|_| cell()).collect()).collect()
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
    for layout in ["random", "dense", "full", "empty"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Svaki poziv u grupi dobija drugačiju slučajnu mrežu, da
            // procesor ne bi naučio napamet kuda grananja idu.
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 200_000 / (n * n));
            let grids: Vec<Grid> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Na punoj mreži 300 × 300 gruba sila radi preko sekunde, pa
                // joj je dovoljna jedna mreža umesto cele grupe.
                let slow = name == "brute_force" && n >= 100;
                let ns = measure(solve, if slow { &grids[..1] } else { &grids });
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>14.1} ns");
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
