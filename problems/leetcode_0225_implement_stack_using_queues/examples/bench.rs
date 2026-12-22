//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0225_implement_stack_using_queues --example bench`
//!
//! n je najveća dubina steka, a vreme je po jednoj naredbi, uz pravljenje i
//! brisanje steka. Zadatak dozvoljava najviše 100 poziva. Dva oblika:
//! - `fill`: n puta `push`, pa n puta `top` i `pop`;
//! - `swing`: n puta `push`, pa 2n puta `push`, `top` i `pop` na toj dubini.
//!
//! Uz rešenja se meri i običan `Vec`, pod imenom `plain`, kao merilo.

use leetcode_0225_implement_stack_using_queues::{Op, PLAIN, Runner, SOLUTIONS};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 300, 1_000, 3_000];
const LAYOUTS: [&str; 2] = ["fill", "swing"];
const ROUNDS: usize = 15;

fn ops(layout: &str, n: usize) -> Vec<Op> {
    let value = |i: usize| Op::Push((i * 7 % 9 + 1) as i32);
    let mut ops: Vec<Op> = (0..n).map(value).collect();
    if layout == "fill" {
        ops.extend((0..n).flat_map(|_| [Op::Top, Op::Pop]));
    } else {
        ops.extend((0..2 * n).flat_map(|i| [value(i), Op::Top, Op::Pop]));
    }
    ops
}

/// Medijana po naredbi, u nanosekundama. Sat se čita tek posle celog kruga.
fn measure(run: Runner, ops: &[Op]) -> f64 {
    let repeat = 20_000_usize.div_ceil(ops.len());
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(8) {
                let start = Instant::now();
                for _ in 0..repeat {
                    black_box(run(black_box(ops)));
                }
                spent += start.elapsed();
                calls += repeat;
            }
            spent.as_nanos() as f64 / (calls * ops.len()) as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let solutions = || SOLUTIONS.into_iter().chain([PLAIN]);
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let list = ops(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, run) in solutions() {
                // Red u redu zauzima memoriju pri svakom upisu, pa svako
                // merenje kreće od čiste memorije.
                let id = format!("{layout}-{n}-{name}");
                let ns = in_fresh_process(&id, || measure(run, &list));
                println!("{layout:<6} n={n:>5}  {name:<16} {ns:>9.2} ns/naredbi");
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
