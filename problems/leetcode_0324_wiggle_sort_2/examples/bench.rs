//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0324_wiggle_sort_2 --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 50.000). Rasporedi: `random` su
//! slučajni brojevi od 0 do 5000, `few` samo tri različite vrednosti, a
//! `sorted` brojevi od 0 do 5000 uređeni rastuće. Svaki niz ima odgovor.
//!
//! `copied` nije rešenje sa stranice: ista podela oko medijane, ali se
//! brojevi prepisuju iz kopije, bez grananja, umesto da se zamenjuju.

use leetcode_0324_wiggle_sort_2::{SOLUTIONS, Solution, solvable};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 50_000];
const ROUNDS: usize = 15;

#[allow(clippy::ptr_arg)]
fn copied(nums: &mut Vec<i32>) {
    let half = nums.len().div_ceil(2);
    let mut parts = nums.clone();
    let median = *parts.select_nth_unstable(half - 1).1;
    let (small, large) = parts.split_at(half);
    // doline: prvo jednaki medijani, pa manji
    let (mut front, mut back) = (0, small.len());
    for &x in small {
        nums[2 * if x < median { back - 1 } else { front }] = x;
        front += usize::from(x == median);
        back -= usize::from(x < median);
    }
    // vrhovi: prvo veći, pa jednaki
    let (mut front, mut back) = (0, large.len());
    for &x in large {
        nums[2 * if x > median { front } else { back - 1 } + 1] = x;
        front += usize::from(x > median);
        back -= usize::from(x == median);
    }
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let top = if layout == "few" { 3 } else { 5_001 };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let mut inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        loop {
                            let mut nums: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
                            if layout == "sorted" {
                                nums.sort_unstable();
                            }
                            if solvable(&nums) {
                                return nums;
                            }
                        }
                    })
                    .collect();
                let start = Instant::now();
                for nums in &mut inputs {
                    solve(black_box(nums));
                }
                spent += start.elapsed();
                black_box(&inputs);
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
    for layout in ["random", "few", "sorted"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [("copied", copied as Solution)];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>7}  {name:<17} {ns:>13.1} ns");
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
