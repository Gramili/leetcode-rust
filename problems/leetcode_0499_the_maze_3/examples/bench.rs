//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0499_the_maze_3 --example bench`
//!
//! n je strana kvadratnog lavirinta; zadatak dozvoljava do 100, a 200 je
//! dodato da se vidi rast. Rasporedi:
//! - `random`: 25 % zidova na slučajnim mestima, slučajni polazak i rupa;
//! - `open`: prazna soba, a preko rupe nijedno kotrljanje ne prelazi;
//! - `comb`: mnogo mesta zaustavljanja i dugačka kotrljanja (`lib.rs`);
//! - `zigzag`: jedan hodnik koji stalno skreće, pa je zapis dugačak.
//!
//! `key` nije raspored na stranici: to je cena zapisa u ključu gomile. Ista
//! Dajkstra od kuglice, jednom sa zapisom i jednom samo sa dužinom.

use leetcode_0499_the_maze_3::{Maze, SOLUTIONS, comb, heap_with_path, zigzag};
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 100, 200];
const ROUNDS: usize = 9;
/// Kad jedan krug traje ovoliko, dovoljna su tri.
const LONG: Duration = Duration::from_millis(400);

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

fn scattered(n: usize, random: &mut Random) -> Case {
    let mut maze: Maze = (0..n)
        .map(|_| (0..n).map(|_| i32::from(random.below(100) < 25)).collect())
        .collect();
    let mut free = || loop {
        let (r, c) = (random.below(n), random.below(n));
        if maze[r][c] == 0 {
            maze[r][c] = 2; // da rupa ne padne na isto polje
            return vec![r as i32, c as i32];
        }
    };
    let (ball, hole) = (free(), free());
    for p in [&ball, &hole] {
        maze[p[0] as usize][p[1] as usize] = 0;
    }
    (maze, ball, hole)
}

fn cases(layout: &str, n: usize) -> Vec<Case> {
    match layout {
        "random" => {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            (0..(120_000 / (n * n)).clamp(12, 256))
                .map(|_| scattered(n, &mut random))
                .collect()
        }
        "open" => vec![(vec![vec![0; n]; n], vec![n as i32 / 2; 2], vec![1; 2])],
        "comb" => vec![(comb(n), vec![0, 0], vec![0, (n - n % 5 - 5) as i32])],
        _ => vec![zigzag(n)],
    }
}

/// `heap_with_path` bez zapisa: u ključu je samo dužina. Vraća dužinu.
fn length_only(maze: Maze, ball: Vec<i32>, hole: Vec<i32>) -> Option<u32> {
    let width = maze[0].len() + 1;
    let mut wall = vec![true; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            wall[(r + 1) * width + c + 1] = cell == 1;
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (ball, hole) = (place(&ball), place(&hole));
    let down = width as isize;
    let mut shortest = vec![u32::MAX; wall.len()];
    let mut done = vec![false; wall.len()];
    let mut heap = BinaryHeap::from([Reverse((0, ball))]);
    while let Some(Reverse((length, from))) = heap.pop() {
        if from == hole {
            return Some(length);
        }
        if done[from] {
            continue;
        }
        done[from] = true;
        for step in [down, -1, 1, -down] {
            let (mut at, mut total) = (from, length);
            while at != hole && !wall[at.wrapping_add_signed(step)] {
                at = at.wrapping_add_signed(step);
                total += 1;
            }
            if at == from || done[at] || total >= shortest[at] {
                continue;
            }
            shortest[at] = total;
            heap.push(Reverse((total, at)));
        }
    }
    None
}

/// Medijana po pozivu, u nanosekundama. Kopije ulaza se prave van sata.
fn measure<T>(all: &[Case], solve: impl Fn(Maze, Vec<i32>, Vec<i32>) -> T) -> f64 {
    let (mut samples, mut rounds) = (Vec::new(), ROUNDS);
    while samples.len() < rounds {
        let (mut spent, mut done) = (Duration::ZERO, 0);
        while spent < Duration::from_millis(15) {
            let batch = all.to_vec();
            let start = Instant::now();
            for (maze, ball, hole) in batch {
                black_box(solve(black_box(maze), ball, hole));
            }
            spent += start.elapsed();
            done += all.len();
        }
        if spent > LONG {
            rounds = 3;
        }
        samples.push(spent.as_nanos() as f64 / done as f64);
    }
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "open", "comb", "zigzag"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let all = cases(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // U dubinu bi ovde trajalo sekundama; to se ne meri.
                let slow = n == 200 && matches!(layout, "random" | "comb");
                if slow && name == "depth_best_pair" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(&all, solve);
                println!("{layout:<7} n={n:>3}  {name:<19} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    let mut rows = Vec::new();
    for layout in ["random", "open", "comb", "zigzag"] {
        let all = cases(layout, 100);
        let with = measure(&all, heap_with_path::find_shortest_way);
        let without = measure(&all, length_only);
        println!("key     {layout:<7} {with:>12.1} ns sa zapisom, {without:>12.1} ns bez");
        rows.push(format!(
            "    {{\"n\": 100, \"layout\": \"{layout}\", \"with_path\": {with:.1}, \"length_only\": {without:.1}}}"
        ));
    }
    sections.push(format!("  \"key\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju, da bi premeštanje projekta radilo.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
