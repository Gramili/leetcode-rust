//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0363_max_sum_of_rectangle_no_larger_than_k --example bench`
//!
//! n je broj redova (zadatak dozvoljava do 100). Rasporedi:
//! - `hard`: n × n, svi brojevi parni a k = 1, pa se k ne može dostići i
//!   ništa se ne prekida ranije;
//! - `loose`: n × n, k = 100.000, pa je svaki zbir dozvoljen;
//! - `mixed`: n × n, bilo koji brojevi i k od 1 do 1000;
//! - `tall`: n × 5, brojevi kao u `hard`.
//!
//! Dva merenja nisu rešenja sa stranice: `sorted_list` je `kadane_first` sa
//! uređenim nizom umesto spajanja, a `long_side` je `ordered_set` koji
//! parove pravi po redovima i kad ih je više nego kolona (samo `tall`).

use leetcode_0363_max_sum_of_rectangle_no_larger_than_k::{SOLUTIONS, Solution};
use std::collections::BTreeSet;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 4] = [10, 30, 60, 100];

fn sorted_list(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    let (rows, cols) = (matrix.len(), matrix[0].len());
    let lines: Vec<Vec<i32>> = if rows > cols {
        (0..cols)
            .map(|c| matrix.iter().map(|row| row[c]).collect())
            .collect()
    } else {
        matrix
    };
    let mut best = i32::MIN;
    let mut earlier = Vec::with_capacity(lines[0].len() + 1);
    for first in 0..lines.len() {
        let mut strip = vec![0; lines[0].len()];
        for line in &lines[first..] {
            for (sum, x) in strip.iter_mut().zip(line) {
                *sum += x;
            }
            let (mut ending, mut top) = (0, i32::MIN);
            for &x in &strip {
                ending = x + ending.max(0);
                top = top.max(ending);
            }
            if top <= best {
                continue;
            }
            if top <= k {
                best = top;
            } else {
                earlier.clear();
                earlier.push(0);
                let mut sum = 0;
                for x in &strip {
                    sum += x;
                    let at = earlier.partition_point(|&e| e < sum - k);
                    if let Some(e) = earlier.get(at) {
                        best = best.max(sum - e);
                    }
                    let place = earlier.partition_point(|&e| e < sum);
                    earlier.insert(place, sum);
                }
            }
            if best == k {
                return k;
            }
        }
    }
    best
}

fn long_side(lines: Vec<Vec<i32>>, k: i32) -> i32 {
    let mut best = i32::MIN;
    for first in 0..lines.len() {
        let mut strip = vec![0; lines[0].len()];
        for line in &lines[first..] {
            for (sum, x) in strip.iter_mut().zip(line) {
                *sum += x;
            }
            let mut earlier = BTreeSet::from([0]);
            let mut sum = 0;
            for x in &strip {
                sum += x;
                if let Some(e) = earlier.range(sum - k..).next() {
                    best = best.max(sum - e);
                }
                earlier.insert(sum);
            }
            if best == k {
                return k;
            }
        }
    }
    best
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiju tabelu.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    let cols = if layout == "tall" { 5 } else { n };
    // Mešoviti ulazi traju vrlo različito, pa ih treba više po krugu.
    let (batch, rounds) = match (layout, n) {
        ("mixed", _) => (300, 11),
        (_, 10) => (200, 15),
        (_, 30) => (20, 11),
        _ => (3, 7),
    };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) {
                let inputs: Vec<(Vec<Vec<i32>>, i32)> = (0..batch)
                    .map(|_| {
                        let mut cell = || match layout {
                            "hard" | "tall" => (next(101) - 50) * 2,
                            _ => next(201) - 100,
                        };
                        let table = (0..n)
                            .map(|_| (0..cols).map(|_| cell()).collect())
                            .collect();
                        let k = match layout {
                            "hard" | "tall" => 1,
                            "loose" => 100_000,
                            _ => 1 + next(1_000),
                        };
                        (table, k)
                    })
                    .collect();
                let start = Instant::now();
                for (table, k) in inputs {
                    black_box(solve(black_box(table), black_box(k)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[rounds / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["hard", "loose", "mixed", "tall"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [
                ("sorted_list", sorted_list as Solution),
                ("long_side", long_side as Solution),
            ];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                if name == "long_side" && layout != "tall" {
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<15} {ns:>12.1} ns");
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
