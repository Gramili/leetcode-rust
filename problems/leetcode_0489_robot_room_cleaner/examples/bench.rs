//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0489_robot_room_cleaner --example bench`
//!
//! n je broj kolona, a redova je upola manje; najveća soba je 100 × 200.
//! Rasporedi:
//! - `open`: prazna soba, robot je u sredini;
//! - `furniture`: 15 % prepreka na slučajnim mestima;
//! - `rooms`: odeljci 9 × 9 sa po jednim prolazom u zidu;
//! - `maze`: slučajan lavirint bez krugova, hodnici široki jedno polje.
//!
//! Uz vreme (ns) idu i naredbe: `_moves` su koraci i udarci zajedno, a
//! `_turns` okreti. Robot je ovde lažan, pa naredba skoro ništa ne košta.

use leetcode_0489_robot_room_cleaner::{FakeRobot, Room, SOLUTIONS, Solver, keep_reachable};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 20, 60, 200];
const ROUNDS: usize = 9;
const ROOMS: usize = 8;

type Case = (Room, (usize, usize));

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

/// Lavirint: iz polja se probija do slučajnog netaknutog, dva dalje.
fn maze(rows: usize, cols: usize, random: &mut Random) -> Room {
    let mut room = vec![vec![0; cols]; rows];
    room[0][0] = 1;
    let mut path = vec![(0_usize, 0_usize)];
    while let Some(&(r, c)) = path.last() {
        let around = [
            (r.wrapping_sub(2), c),
            (r + 2, c),
            (r, c.wrapping_sub(2)),
            (r, c + 2),
        ];
        let fresh: Vec<_> = around
            .into_iter()
            .filter(|&(y, x)| y < rows && x < cols && room[y][x] == 0)
            .collect();
        if fresh.is_empty() {
            path.pop();
            continue;
        }
        let (y, x) = fresh[random.below(fresh.len())];
        room[y][x] = 1;
        room[(r + y) / 2][(c + x) / 2] = 1;
        path.push((y, x));
    }
    room
}

fn make(layout: &str, n: usize, random: &mut Random) -> Case {
    let (rows, cols) = (n / 2, n);
    let mut room = vec![vec![1; cols]; rows];
    let mut start = (rows / 2, cols / 2);
    match layout {
        "furniture" => {
            for cell in room.iter_mut().flatten() {
                *cell = i32::from(random.below(100) >= 15);
            }
        }
        "rooms" => {
            for (r, row) in room.iter_mut().enumerate() {
                for (c, cell) in row.iter_mut().enumerate() {
                    *cell = i32::from(r % 10 != 9 && c % 10 != 9);
                }
            }
            // Po jedan prolaz desno i dole iz svakog odeljka.
            for r in (0..rows).step_by(10) {
                for c in (0..cols).step_by(10) {
                    let door = (r + random.below(9.min(rows - r)), c + 9);
                    if door.1 + 1 < cols {
                        room[door.0][door.1] = 1;
                    }
                    let door = (r + 9, c + random.below(9.min(cols - c)));
                    if door.0 + 1 < rows {
                        room[door.0][door.1] = 1;
                    }
                }
            }
            start = (0, 0);
        }
        "maze" => {
            room = maze(rows, cols, random);
            start = (0, 0);
        }
        _ => {}
    }
    room[start.0][start.1] = 1;
    keep_reachable(&mut room, start);
    (room, start)
}

/// Medijana po pozivu, u nanosekundama. Roboti se prave i brišu van sata.
fn measure(clean: Solver, all: &[Case]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(20) {
                let mut robots: Vec<FakeRobot> = all
                    .iter()
                    .map(|(room, at)| FakeRobot::new(room, *at))
                    .collect();
                let start = Instant::now();
                for robot in &mut robots {
                    clean(black_box(robot));
                }
                spent += start.elapsed();
                calls += all.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn run() {
    let mut sections = Vec::new();
    for layout in ["open", "furniture", "rooms", "maze"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = if layout == "open" { 1 } else { ROOMS };
            let all: Vec<Case> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let cells: i32 = all.iter().flat_map(|(room, _)| room.iter().flatten()).sum();
            let mut fields = vec![
                format!("\"n\": {n}"),
                format!("\"cells\": {}", f64::from(cells) / count as f64),
            ];
            for (name, clean) in SOLUTIONS {
                let ns = measure(clean, &all);
                let (mut moves, mut turns) = (0, 0);
                for (room, at) in &all {
                    let mut robot = FakeRobot::new(room, *at);
                    clean(&mut robot);
                    moves += robot.steps + robot.bumps;
                    turns += robot.turns;
                }
                let mean = |sum: usize| sum as f64 / count as f64;
                let (moves, turns) = (mean(moves), mean(turns));
                println!("{layout:<9} n={n:>3} {name:<17} {ns:>12.1} ns {moves:>9} {turns:>9}");
                fields.push(format!("\"{name}\": {ns:.1}"));
                fields.push(format!("\"{name}_moves\": {moves}"));
                fields.push(format!("\"{name}_turns\": {turns}"));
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

fn main() {
    // Rekurzija prvog rešenja je duboka koliko i soba.
    let big = std::thread::Builder::new().stack_size(256 << 20);
    big.spawn(run).unwrap().join().unwrap();
}
