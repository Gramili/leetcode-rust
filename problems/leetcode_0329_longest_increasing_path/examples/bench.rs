//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0329_longest_increasing_path --example bench`
//!
//! n je strana kvadratne tabele, najviše 200, dakle do 40.000 polja:
//! - `random`: brojevi iz celog opsega, skoro svi različiti;
//! - `digits`: brojevi od 0 do 9, pa ima mnogo jednakih suseda;
//! - `slope`: broj je red plus kolona; najduži put ima 2n - 1 polja;
//! - `snake`: jedan put kroz sva polja, najduži mogući.
//!
//! `padded_memo` nije na stranici: pamćenje sa okvirom oko tabele u jednom
//! nizu, isto kao u skidanju slojeva.

use leetcode_0329_longest_increasing_path::{SOLUTIONS, Solver, snake};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 5, 10, 30, 100, 200];
const ROUNDS: usize = 15;

fn padded_memo(matrix: Vec<Vec<i32>>) -> i32 {
    fn from(value: &[i32], known: &mut [i32], width: usize, at: usize) -> i32 {
        if known[at] != 0 {
            return known[at];
        }
        let mut best = 0;
        for to in [at - width, at - 1, at + 1, at + width] {
            if value[to] > value[at] {
                best = best.max(from(value, known, width, to));
            }
        }
        known[at] = best + 1;
        best + 1
    }

    let (rows, cols) = (matrix.len(), matrix[0].len());
    let width = cols + 2;
    let mut value = vec![-1; (rows + 2) * width];
    for (r, row) in matrix.iter().enumerate() {
        let start = (r + 1) * width + 1;
        value[start..start + cols].copy_from_slice(row);
    }
    let mut known = vec![0; value.len()];
    let mut longest = 0;
    for r in 1..=rows {
        for at in r * width + 1..=r * width + cols {
            longest = longest.max(from(&value, &mut known, width, at));
        }
    }
    longest
}

fn make(layout: &str, n: usize, below: &mut impl FnMut(u64) -> u64) -> Vec<Vec<i32>> {
    let top = if layout == "digits" { 10 } else { 1 << 31 };
    match layout {
        "slope" => (0..n as i32)
            .map(|r| (0..n as i32).map(|c| r + c).collect())
            .collect(),
        "snake" => snake(n, n),
        _ => (0..n)
            .map(|_| (0..n).map(|_| below(top) as i32).collect())
            .collect(),
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv u grupi dobija drugačiju
/// tabelu, osim kod kosine i zmije, koje za datu veličinu postoje samo jedne.
fn measure(solve: Solver, inputs: &[Vec<Vec<i32>>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(6) {
                let batch = inputs.to_vec();
                let start = Instant::now();
                for matrix in batch {
                    black_box(solve(black_box(matrix)));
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

/// Dokle svi putevi uopšte mogu da se isprobaju.
fn too_long(layout: &str, n: usize) -> bool {
    match layout {
        "slope" => n > 10,
        "snake" => n > 5,
        _ => false,
    }
}

fn run() {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    let mut sections = Vec::new();
    for layout in ["random", "digits", "slope", "snake"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let count = 256.min(1 + 40_000 / (n * n));
            let inputs: Vec<_> = (0..count).map(|_| make(layout, n, &mut below)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("padded_memo", padded_memo as Solver)])
            {
                if name == "every_path" && too_long(layout, n) {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let few = if name == "every_path" { 8 } else { count };
                let ns = measure(solve, &inputs[..few.min(count)]);
                println!("{layout:<7} n={n:>4}  {name:<12} {ns:>12.1} ns");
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

/// Pamćenje na zmiji ide 40.000 poziva u dubinu, pa sve radi u niti sa
/// velikim stack-om.
fn main() {
    let thread = std::thread::Builder::new().stack_size(256 << 20);
    thread.spawn(run).unwrap().join().unwrap();
}
