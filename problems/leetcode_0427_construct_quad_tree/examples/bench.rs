//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0427_construct_quad_tree --example bench`
//!
//! n je stranica tabele (zadatak dozvoljava do 64). Rasporedi:
//! - `blocks`: pet slučajnih pravougaonika na podlozi, kao gruba slika;
//! - `random`: svako polje je slučajno, pa je skoro svako polje svoj list;
//! - `uniform`: cela tabela jedne boje, stablo od jednog čvora;
//! - `corner`: samo poslednje polje je druge boje, pa ga pregled po redovima
//!   nađe tek na kraju svakog kvadrata.

use leetcode_0427_construct_quad_tree::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [2, 4, 8, 16, 32, 64];
const ROUNDS: usize = 11;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn table(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    let base = random.below(2) as i32;
    let mut grid = vec![vec![base; n]; n];
    match layout {
        "blocks" => {
            for _ in 0..5 {
                let (r, c) = (random.below(n), random.below(n));
                let (h, w) = (1 + random.below(n - r), 1 + random.below(n - c));
                let color = random.below(2) as i32;
                for row in &mut grid[r..r + h] {
                    row[c..c + w].fill(color);
                }
            }
        }
        "random" => {
            for x in grid.iter_mut().flatten() {
                *x = random.below(2) as i32;
            }
        }
        "corner" => grid[n - 1][n - 1] = 1 - base,
        _ => {}
    }
    grid
}

/// Medijana po pozivu, u nanosekundama. Oslobađanje tabele ulazi u merenje,
/// jer je rešenje dobija u vlasništvo; oslobađanje stabla ne ulazi.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = 256.min(1 + 40_000 / (n * n));
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(3) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa svaki krug kreće od uredne memorije.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let grids: Vec<_> = (0..size).map(|_| table(layout, n, &mut random)).collect();
                let mut roots = Vec::with_capacity(size);
                let start = Instant::now();
                for grid in grids {
                    roots.push(solve(black_box(grid)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(roots);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["blocks", "random", "uniform", "corner"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>3}  {name:<13} {ns:>11.1} ns");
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
