//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0317_shortest_distance_from_all_buildings --example bench`
//!
//! n je strana kvadratne tabele; zadatak dozvoljava do 50. Rasporedi:
//! - `few`: četiri zgrade i 20 % prepreka, na slučajnim mestima;
//! - `many`: 20 % zgrada i 10 % prepreka;
//! - `streets`: prave ulice, a između njih same zgrade (`lib.rs`);
//! - `detour`: dve zgrade i dva zida koja teraju na zaobilazak (`lib.rs`).
//!
//! Kod prva dva odgovor uvek postoji: polja van najveće povezane oblasti i
//! zgrade koje je ne dodiruju pretvore se u prepreke.

use leetcode_0317_shortest_distance_from_all_buildings::{SOLUTIONS, Solver, detour, streets};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [5, 10, 25, 50];
const ROUNDS: usize = 9;

type Grid = Vec<Vec<i32>>;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn around(r: usize, c: usize, n: usize) -> impl Iterator<Item = (usize, usize)> {
    let sides = [
        (r.wrapping_sub(1), c),
        (r + 1, c),
        (r, c.wrapping_sub(1)),
        (r, c + 1),
    ];
    sides.into_iter().filter(move |&(y, x)| y < n && x < n)
}

/// Zadrži samo najveću povezanu oblast praznih polja i zgrade uz nju.
fn connect(grid: &mut Grid) {
    let n = grid.len();
    let cells = || (0..n).flat_map(|r| (0..n).map(move |c| (r, c)));
    let mut part = vec![vec![0; n]; n];
    let (mut last, mut largest) = (0, (0, 0));
    for (r, c) in cells() {
        if grid[r][c] != 0 || part[r][c] != 0 {
            continue;
        }
        last += 1;
        part[r][c] = last;
        let (mut stack, mut size) = (vec![(r, c)], 0);
        while let Some((r, c)) = stack.pop() {
            size += 1;
            for (y, x) in around(r, c, n) {
                if grid[y][x] == 0 && part[y][x] == 0 {
                    part[y][x] = last;
                    stack.push((y, x));
                }
            }
        }
        largest = largest.max((size, last));
    }
    for (r, c) in cells() {
        let inside = |(y, x): (usize, usize)| part[y][x] == largest.1;
        let keep = match grid[r][c] {
            0 => inside((r, c)),
            _ => around(r, c, n).any(inside),
        };
        if !keep {
            grid[r][c] = 2;
        }
    }
}

fn make(layout: &str, n: usize, random: &mut Random) -> Grid {
    match layout {
        "streets" => return streets(n),
        "detour" => return detour(n),
        _ => {}
    }
    loop {
        let mut grid = vec![vec![0; n]; n];
        let (homes, blocks) = if layout == "few" { (0, 20) } else { (20, 10) };
        for cell in grid.iter_mut().flatten() {
            *cell = match random.below(100) {
                x if x < homes => 1,
                x if x < homes + blocks => 2,
                _ => 0,
            };
        }
        if layout == "few" {
            for _ in 0..4 {
                grid[random.below(n)][random.below(n)] = 1;
            }
        }
        connect(&mut grid);
        // Bez ijedne zgrade ulaz nije dozvoljen.
        if grid.iter().flatten().any(|&cell| cell == 1) {
            return grid;
        }
    }
}

/// Medijana po pozivu, u nanosekundama. Kopije se prave i brišu van merenja.
fn measure(solve: Solver, all: &[Grid]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                let batch = all.to_vec();
                let start = Instant::now();
                for grid in batch {
                    black_box(solve(black_box(grid)));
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

fn main() {
    let mut sections = Vec::new();
    for layout in ["few", "many", "streets", "detour"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let count = match layout {
                "few" | "many" => 128.min(1 + 10_000 / (n * n)),
                _ => 1,
            };
            let all: Vec<Grid> = (0..count).map(|_| make(layout, n, &mut random)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &all);
                println!("{layout:<8} n={n:>3}  {name:<15} {ns:>12.1} ns");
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
