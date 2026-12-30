//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0490_the_maze --example bench`
//!
//! n je strana kvadratnog lavirinta; zadatak dozvoljava do 100, a 400 je
//! dodato da se vidi rast. Rasporedi:
//! - `random`: 25 % zidova na slučajnim mestima;
//! - `open`: prazna soba, staje se samo uz ivicu;
//! - `comb`: mnogo mesta zaustavljanja i dugačka kotrljanja (`lib.rs`);
//! - `questions`: kao `random`, ali 100 pitanja nad istim lavirintom.
//!
//! Kod `open` i `comb` odredište je polje na kom se ne može stati, pa se
//! obiđe sve. Kod druga dva odredište je slučajno.

use leetcode_0490_the_maze::ready_stops::Stops;
use leetcode_0490_the_maze::{Maze, SOLUTIONS, comb};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 400];
const ROUNDS: usize = 9;
const QUESTIONS: usize = 100;

type Case = (Maze, Vec<i32>, Vec<i32>);

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn scattered(n: usize, random: &mut Random) -> Maze {
    (0..n)
        .map(|_| (0..n).map(|_| i32::from(random.below(100) < 25)).collect())
        .collect()
}

fn free_cell(maze: &Maze, random: &mut Random) -> Vec<i32> {
    loop {
        let (r, c) = (random.below(maze.len()), random.below(maze.len()));
        if maze[r][c] == 0 {
            return vec![r as i32, c as i32];
        }
    }
}

fn question(maze: &Maze, random: &mut Random) -> Case {
    let start = free_cell(maze, random);
    loop {
        let goal = free_cell(maze, random);
        if goal != start {
            return (maze.clone(), start, goal);
        }
    }
}

/// Medijana po pozivu, u nanosekundama. `run` vraća samo mereno vreme.
fn measure(calls: usize, mut run: impl FnMut() -> Duration) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut done) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(15) {
                spent += run();
                done += calls;
            }
            spent.as_nanos() as f64 / done as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "open", "comb", "questions"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let all: Vec<Case> = match layout {
                "random" => (0..(200_000 / (n * n)).clamp(8, 256))
                    .map(|_| {
                        let maze = scattered(n, &mut random);
                        question(&maze, &mut random)
                    })
                    .collect(),
                "open" => {
                    let half = n as i32 / 2;
                    vec![(vec![vec![0; n]; n], vec![half; 2], vec![1; 2])]
                }
                "comb" => vec![(comb(n), vec![0, 0], vec![1, 0])],
                _ => {
                    let maze = scattered(n, &mut random);
                    (0..QUESTIONS)
                        .map(|_| question(&maze, &mut random))
                        .collect()
                }
            };
            // Kod `questions` je vreme za svih sto pitanja zajedno.
            let many = layout == "questions";
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let calls = if many { 1 } else { all.len() };
                let ns = if many && name == "ready_stops" {
                    measure(calls, || {
                        let start = Instant::now();
                        let ready = Stops::new(black_box(&all[0].0));
                        for (_, from, goal) in &all {
                            black_box(ready.has_path(black_box(from), black_box(goal)));
                        }
                        start.elapsed()
                    })
                } else {
                    // Kopije se prave van sata; svaki poziv uzima svoju.
                    measure(calls, || {
                        let batch = all.clone();
                        let start = Instant::now();
                        for (maze, from, goal) in batch {
                            black_box(solve(black_box(maze), from, goal));
                        }
                        start.elapsed()
                    })
                };
                println!("{layout:<9} n={n:>3}  {name:<16} {ns:>12.1} ns");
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
