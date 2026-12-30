//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0407_trapping_rain_water_2 --example bench`
//!
//! n je strana kvadratne tabele, najviše 200, dakle do 40.000 polja:
//! - `random`: nasumične visine do 20.000;
//! - `low`: nasumične visine od 0 do 9;
//! - `terrain`: brežuljci, zbir nekoliko talasa, do 20.000;
//! - `bowl`: visoka ivica i nasumično dno, sve pod vodom;
//! - `spiral`: hodnik od ivice do sredine, mnogo prolaza za ponavljanje.
//!
//! `flat_heap` nije na stranici: `heap` nad jednim nizom, kao kod preostala dva.

use leetcode_0407_trapping_rain_water_2::{SOLUTIONS, Solution, spiral};
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [5, 10, 30, 100, 200];
const ROUNDS: usize = 11;
const TOP: usize = 20_001;

fn flat_heap(height_map: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (height_map.len(), height_map[0].len());
    let height: Vec<i32> = height_map.into_iter().flatten().collect();
    let mut seen = vec![false; rows * cols];
    let mut border = BinaryHeap::new();
    for r in 0..rows {
        for c in 0..cols {
            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {
                let at = r * cols + c;
                seen[at] = true;
                border.push(Reverse((height[at], at as u32)));
            }
        }
    }
    let mut water = 0;
    while let Some(Reverse((level, at))) = border.pop() {
        let at = at as usize;
        let c = at % cols;
        let near = [
            (at >= cols, at.wrapping_sub(cols)),
            (at + cols < height.len(), at + cols),
            (c > 0, at.wrapping_sub(1)),
            (c + 1 < cols, at + 1),
        ];
        for (inside, to) in near {
            if !inside || seen[to] {
                continue;
            }
            seen[to] = true;
            water += (level - height[to]).max(0);
            border.push(Reverse((level.max(height[to]), to as u32)));
        }
    }
    water
}

fn make(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<Vec<i32>> {
    if layout == "spiral" {
        return spiral(n, 1 + below(TOP - 1) as i32);
    }
    let waves: Vec<[f64; 3]> = (0..6)
        .map(|_| {
            [
                (below(200) as f64 - 100.0) / 500.0,
                (below(200) as f64 - 100.0) / 500.0,
                below(628) as f64 / 100.0,
            ]
        })
        .collect();
    let mut height = |r: usize, c: usize| match layout {
        "low" => below(10) as i32,
        "terrain" => {
            let wave = |w: &[f64; 3]| (r as f64 * w[0] + c as f64 * w[1] + w[2]).sin();
            let sum: f64 = waves.iter().map(wave).sum();
            ((sum / 12.0 + 0.5) * (TOP - 1) as f64) as i32
        }
        "bowl" if r == 0 || c == 0 || r == n - 1 || c == n - 1 => TOP as i32 - 1,
        _ => below(TOP) as i32,
    };
    (0..n)
        .map(|r| (0..n).map(|c| height(r, c)).collect())
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv u grupi ima drugu tabelu.
fn measure(solve: Solution, inputs: &[Vec<Vec<i32>>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for map in batch {
                    black_box(solve(black_box(map)));
                }
                spent += start.elapsed();
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let mut sections = Vec::new();
    for layout in ["random", "low", "terrain", "bowl", "spiral"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = 256.min(4 + 10_000 / (n * n));
            let inputs: Vec<_> = (0..count).map(|_| make(layout, n, &mut below)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("flat_heap", flat_heap as Solution)])
            {
                let ns = measure(solve, &inputs);
                println!("{layout:<8} n={n:>4}  {name:<15} {ns:>13.1} ns");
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
