//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0447_number_of_boomerangs --example bench`
//!
//! n je broj tačaka (zadatak dozvoljava do 500). Rasporedi:
//! - `random`: nasumične tačke iz celog opsega, skoro bez jednakih
//!   rastojanja;
//! - `grid`: nasumična polja male mreže, dva puta veće od broja tačaka, pa
//!   se rastojanja stalno ponavljaju.

use leetcode_0447_number_of_boomerangs::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 100, 200, 500];
const ROUNDS: usize = 15;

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

fn points(layout: &str, n: usize, random: &mut Random) -> Vec<Vec<i32>> {
    if layout == "grid" {
        // Prvih n polja izmešane mreže: sve su različite.
        let side = (2 * n).isqrt() + 1;
        let mut cells: Vec<usize> = (0..side * side).collect();
        for i in 0..n {
            let j = i + random.below(cells.len() - i);
            cells.swap(i, j);
        }
        let point = |c: &usize| vec![(c % side) as i32, (c / side) as i32];
        return cells[..n].iter().map(point).collect();
    }
    let mut out: Vec<Vec<i32>> = Vec::with_capacity(n);
    while out.len() < n {
        let mut one = || random.below(20_001) as i32 - 10_000;
        let p = vec![one(), one()];
        if !out.contains(&p) {
            out.push(p);
        }
    }
    out
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije tačke.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let batch = (2_000 / (n * n / 10 + 1)).clamp(1, 200);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<_> = (0..batch).map(|_| points(layout, n, &mut random)).collect();
                let start = Instant::now();
                for input in inputs {
                    black_box(solve(black_box(input)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "grid"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>13.1} ns");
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
