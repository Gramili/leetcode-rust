//! Meri oba rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0223_rectangle_area --example bench`
//!
//! Jedan poziv uvek ima osam brojeva, pa n nije veličina ulaza nego koliko
//! se različitih parova meri u krug. Tri oblika:
//! - `random`: dva slučajna pravougaonika;
//! - `apart`: razdvojeni po obe ose;
//! - `inside`: drugi je ceo u prvom.

use leetcode_0223_rectangle_area::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

type Pair = ([i32; 4], [i32; 4]);

fn pairs(layout: &str, n: usize) -> Vec<Pair> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut between = |from: i32, to: i32| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        from + ((state >> 20) % (to - from + 1) as u64) as i32
    };
    let mut rectangle = |from: i32, to: i32| {
        let (x, y) = (between(from, to), between(from, to));
        let (u, v) = (between(from, to), between(from, to));
        [x.min(u), y.min(v), x.max(u), y.max(v)]
    };
    (0..n)
        .map(|_| match layout {
            "random" => (rectangle(-10_000, 10_000), rectangle(-10_000, 10_000)),
            "apart" => (rectangle(-10_000, -1), rectangle(1, 10_000)),
            _ => {
                let a = rectangle(-10_000, 10_000);
                // Uvlačenje za četvrtinu strane, sa svake strane.
                let (w, h) = ((a[2] - a[0]) / 4, (a[3] - a[1]) / 4);
                (a, [a[0] + w, a[1] + h, a[2] - w, a[3] - h])
            }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita tek posle mnogo poziva.
fn measure(solve: Solver, pairs: &[Pair]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let repeat = 100_000_usize.div_ceil(pairs.len());
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let start = Instant::now();
                for _ in 0..repeat {
                    for &(a, b) in black_box(pairs) {
                        black_box(solve(a[0], a[1], a[2], a[3], b[0], b[1], b[2], b[3]));
                    }
                }
                spent += start.elapsed();
                calls += repeat * pairs.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "apart", "inside"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let input = pairs(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &input);
                println!("{layout:<7} n={n:>6}  {name:<11} {ns:>8.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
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
