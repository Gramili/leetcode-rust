//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0375_guess_number_higher_or_lower_2 --example bench`
//!
//! n je najveći mogući broj (zadatak dozvoljava do 200). Ulaz je samo n, pa
//! drugačijih ulaza iste veličine nema. Rekurzija je merena do n = 15.
//!
//! Dva načina nisu rešenja sa stranice: `memo` je ista podela rekurzijom od
//! gore, sa pamćenjem, a `upper_half` je `interval_dp` koji ne probaje
//! ništa levo od sredine (za neke delove netačno, za ceo opseg tačno).

use leetcode_0375_guess_number_higher_or_lower_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 9] = [2, 5, 8, 12, 15, 30, 50, 100, 200];
const ROUNDS: usize = 11;

fn memo(n: i32) -> i32 {
    fn worst(low: usize, high: usize, known: &mut [Vec<i32>]) -> i32 {
        if low >= high {
            return 0;
        }
        if known[low][high] == 0 {
            let tries = low..=high;
            known[low][high] = tries
                .map(|x| x as i32 + worst(low, x - 1, known).max(worst(x + 1, high, known)))
                .min()
                .unwrap_or(0);
        }
        known[low][high]
    }
    let n = n as usize;
    worst(1, n, &mut vec![vec![0; n + 1]; n + 1])
}

fn upper_half(n: i32) -> i32 {
    let n = n as usize;
    let mut cost = vec![vec![0; n + 2]; n + 2];
    for low in (1..n).rev() {
        for high in low + 1..=n {
            let mut best = i32::MAX;
            for x in (low + high) / 2..=high {
                let rest = cost[low][x - 1].max(cost[x + 1][high]);
                best = best.min(x as i32 + rest);
            }
            cost[low][high] = best;
        }
    }
    cost[1][n]
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, n: i32) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            // prvo koliko poziva staje u merljivo vreme, pa svi zajedno
            let (mut calls, mut spent) = (1_u32, Duration::ZERO);
            while spent < Duration::from_millis(4) {
                calls *= 2;
                let start = Instant::now();
                for _ in 0..calls {
                    black_box(solve(black_box(n)));
                }
                spent = start.elapsed();
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let others: [(&str, Solution); 2] = [("memo", memo), ("upper_half", upper_half)];
    for n in 1..=200 {
        for (name, solve) in others {
            assert_eq!(solve(n), SOLUTIONS[2].1(n), "{name}: {n}");
        }
    }
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS.into_iter().chain(others) {
            let text = if name == "recursion" && n > 15 {
                "null".to_string()
            } else {
                format!("{:.1}", measure(solve, n))
            };
            println!("n={n:>4}  {name:<16} {text:>13} ns");
            fields.push(format!("\"{name}\": {text}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = rows.join(",\n");
    std::fs::write(&path, format!("{{\n  \"n\": [\n{body}\n  ]\n}}\n")).expect("upis bench.json");
    println!("-> {path}");
}
