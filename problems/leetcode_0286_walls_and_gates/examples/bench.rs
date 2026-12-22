//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0286_walls_and_gates --example bench`
//!
//! n je strana kvadratne tabele; zadatak dozvoljava do 250. Rasporedi:
//! - `walls`: 30 % zidova i n vrata, na slučajnim mestima;
//! - `open`: bez zidova, n vrata na slučajnim mestima;
//! - `one`: bez zidova, jedna vrata na slučajnom mestu;
//! - `corridor`: hodnik iz `lib.rs`, najgori za posebne pretrage.

use leetcode_0286_walls_and_gates::{SOLUTIONS, Solver, corridor};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 250];
const ROUNDS: usize = 11;

type Rooms = Vec<Vec<i32>>;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Rooms {
    if layout == "corridor" {
        return corridor(n);
    }
    let mut rooms = vec![vec![i32::MAX; n]; n];
    if layout == "walls" {
        for room in rooms.iter_mut().flatten() {
            if random.below(10) < 3 {
                *room = -1;
            }
        }
    }
    for _ in 0..if layout == "one" { 1 } else { n } {
        rooms[random.below(n)][random.below(n)] = 0;
    }
    rooms
}

/// Medijana po pozivu, u nanosekundama. Kopije se prave i brišu van
/// merenja, jer rešenje menja tabelu u mestu.
fn measure(solve: Solver, all: &[Rooms], rounds: usize) -> f64 {
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) {
                let mut batch = all.to_vec();
                let start = Instant::now();
                for rooms in &mut batch {
                    solve(black_box(rooms));
                }
                spent += start.elapsed();
                calls += all.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["walls", "open", "one", "corridor"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = 256.min(1 + 100_000 / (n * n));
            let all: Vec<Rooms> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Bez zidova i sa jednim vratima bi trajalo desetine sekundi.
                if name == "from_rooms" && layout == "one" && n > 100 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let slow =
                    n >= 100 && name.starts_with("from") && matches!(layout, "one" | "corridor");
                let (all, rounds) = if slow {
                    (&all[..1], 3)
                } else {
                    (&all[..], ROUNDS)
                };
                let ns = measure(solve, all, rounds);
                println!("{layout:<8} n={n:>4}  {name:<11} {ns:>14.1} ns");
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
