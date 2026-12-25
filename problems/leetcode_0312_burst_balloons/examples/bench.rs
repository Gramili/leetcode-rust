//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0312_burst_balloons --example bench`
//!
//! n je broj balona (zadatak dozvoljava do 300), a brojevi su slučajni, od 0
//! do 100. Svi redosledi su mereni do 10 balona, a skupovi do 20.
//!
//! Dva načina nisu rešenja sa stranice: `memo` je ista podela rekurzijom od
//! gore, a `by_rows` je `last_balloon` sa zamenjenim unutrašnjim petljama,
//! pa se tabela čita samo po redovima.

use leetcode_0312_burst_balloons::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [1, 3, 5, 8, 10, 20, 100, 300];
const ROUNDS: usize = 11;

fn framed(nums: &[i32]) -> Vec<i32> {
    let mut row = vec![1; nums.len() + 2];
    row[1..=nums.len()].copy_from_slice(nums);
    row
}

fn memo(nums: Vec<i32>) -> i32 {
    fn best(left: usize, right: usize, row: &[i32], known: &mut [Vec<i32>]) -> i32 {
        if right - left < 2 {
            return 0;
        }
        if known[left][right] < 0 {
            known[left][right] = (left + 1..right)
                .map(|last| {
                    row[left] * row[last] * row[right]
                        + best(left, last, row, known)
                        + best(last, right, row, known)
                })
                .max()
                .unwrap_or(0);
        }
        known[left][right]
    }
    let row = framed(&nums);
    let mut known = vec![vec![-1; row.len()]; row.len()];
    best(0, row.len() - 1, &row, &mut known)
}

/// Kad na red dođe `last`, polje (left, last) je već dobilo sve kandidate.
fn by_rows(nums: Vec<i32>) -> i32 {
    let row = framed(&nums);
    let size = row.len();
    let mut best = vec![vec![0; size]; size];
    for left in (0..size - 2).rev() {
        let (upper, done) = best.split_at_mut(left + 1);
        let current = &mut upper[left];
        for last in left + 1..size - 1 {
            let part = current[last];
            let pair = row[left] * row[last];
            let from = &done[last - left - 1][last + 1..];
            let slots = current[last + 1..].iter_mut();
            for ((slot, &other), &x) in slots.zip(from).zip(&row[last + 1..]) {
                *slot = (*slot).max(part + pair * x + other);
            }
        }
    }
    best[0][size - 1]
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji red.
fn measure(solve: Solution, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    let batch = if n < 9 { 200 } else { 1 };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<i32>> = (0..batch * if n < 100 { 20 } else { 1 })
                    .map(|_| (0..n).map(|_| below(101) as i32).collect())
                    .collect();
                let count = inputs.len();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed();
                calls += count;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Jedno jedino merenje, za ono što traje sekundama.
fn once(solve: Solution, n: usize) -> f64 {
    let nums: Vec<i32> = (0..n).map(|i| (i * 37 % 101) as i32).collect();
    let start = Instant::now();
    black_box(solve(black_box(nums)));
    start.elapsed().as_nanos() as f64
}

fn main() {
    let others: [(&str, Solution); 2] = [("memo", memo), ("by_rows", by_rows)];
    for n in 1..60 {
        let nums: Vec<i32> = (0..n).map(|i| i * i * 31 % 101).collect();
        for (name, solve) in others {
            assert_eq!(solve(nums.clone()), SOLUTIONS[2].1(nums.clone()), "{name}");
        }
    }
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain(others) {
            let ns = match name {
                "all_orders" if n > 10 => None,
                "subsets" if n > 20 => None,
                "all_orders" | "subsets" if n >= 10 => Some(once(solve, n)),
                _ => Some(measure(solve, n)),
            };
            let text = ns.map_or("null".to_string(), |v| format!("{v:.1}"));
            println!("n={n:>4}  {name:<14} {text:>15} ns");
            fields.push(format!("\"{name}\": {text}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = rows.join(",\n");
    std::fs::write(&path, format!("{{\n  \"n\": [\n{body}\n  ]\n}}\n")).expect("upis bench.json");
    println!("-> {path}");
}
