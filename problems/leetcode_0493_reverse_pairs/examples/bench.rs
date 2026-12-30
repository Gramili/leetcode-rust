//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0493_reverse_pairs --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 50.000). Rasporedi: `random` su
//! bilo koji 32-bitni brojevi, `rising` isti takvi uređeni rastuće, a
//! `falling` opadajuće.
//!
//! `blocks` nije rešenje sa stranice: isto spajanje, ali se delovi od po 16
//! brojeva prvo reše grubom silom, umesto da se kreće od pojedinačnih.
//! Nije ni `half_limit`: gruba sila bez `i64`, koja umesto dvostrukog desnog
//! gleda polovinu levog, zaokruženu naviše, pa može da poredi više odjednom.

use leetcode_0493_reverse_pairs::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 50_000];

fn blocks(mut nums: Vec<i32>) -> i32 {
    const BLOCK: usize = 16;
    let mut count = 0;
    for block in nums.chunks_mut(BLOCK) {
        for (i, &x) in block.iter().enumerate() {
            for &y in &block[i + 1..] {
                count += usize::from(i64::from(x) > 2 * i64::from(y));
            }
        }
        block.sort_unstable();
    }
    let mut half = BLOCK;
    while half < nums.len() {
        for block in nums.chunks_mut(2 * half) {
            let (left, right) = block.split_at(half.min(block.len()));
            let mut small = 0;
            for &x in left {
                while small < right.len() && i64::from(x) > 2 * i64::from(right[small]) {
                    small += 1;
                }
                count += small;
            }
            block.sort();
        }
        half *= 2;
    }
    count as i32
}

fn half_limit(nums: Vec<i32>) -> i32 {
    let mut count = 0;
    for (i, &x) in nums.iter().enumerate() {
        // 2 * y < x važi tačno kad je y ispod polovine zaokružene naviše
        let limit = (x >> 1) + (x & 1);
        count += nums[i + 1..].iter().filter(|&&y| y < limit).count();
    }
    count as i32
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize, rounds: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as i32
    };
    let batch = (50_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut nums: Vec<i32> = (0..n).map(|_| next()).collect();
                        match layout {
                            "rising" => nums.sort_unstable(),
                            "falling" => nums.sort_unstable_by(|a, b| b.cmp(a)),
                            _ => {}
                        }
                        nums
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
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
    for layout in ["random", "rising", "falling"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [("blocks", blocks as Solution), ("half_limit", half_limit)];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                debug_assert_eq!(solve(vec![i32::MIN, 3, 1, i32::MIN, i32::MAX]), 5);
                // Spora merenja traju dovoljno i u manje krugova.
                let slow =
                    matches!(name, "brute_force" | "sorted_list" | "half_limit") && n >= 10_000;
                let ns = measure(solve, layout, n, if slow { 3 } else { 15 });
                println!("{layout:<8} n={n:>6}  {name:<12} {ns:>13.1} ns");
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
