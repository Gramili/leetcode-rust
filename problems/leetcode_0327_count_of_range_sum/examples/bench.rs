//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0327_count_of_range_sum --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000), a opseg je od -1000 do
//! 1000. Rasporedi: `random` su bilo koji 32-bitni brojevi, `small` od -1000
//! do 1000, a `positive` od 1 do 1000, pa su prefiksni zbirovi već uređeni.
//!
//! `blocks` nije rešenje sa stranice: isto spajanje, ali se delovi od po 16
//! zbirova prvo reše grubom silom, umesto da se kreće od pojedinačnih.

use leetcode_0327_count_of_range_sum::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];

fn blocks(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {
    const BLOCK: usize = 16;
    let (lower, upper) = (i64::from(lower), i64::from(upper));
    let mut sums = Vec::with_capacity(nums.len() + 1);
    let mut sum = 0;
    sums.push(sum);
    for x in nums {
        sum += i64::from(x);
        sums.push(sum);
    }
    let mut count = 0;
    for block in sums.chunks_mut(BLOCK) {
        for (i, a) in block.iter().enumerate() {
            for b in &block[i + 1..] {
                count += usize::from((lower..=upper).contains(&(b - a)));
            }
        }
        block.sort_unstable();
    }
    let mut half = BLOCK;
    while half < sums.len() {
        for block in sums.chunks_mut(2 * half) {
            let (left, right) = block.split_at(half.min(block.len()));
            let (mut from, mut to) = (0, 0);
            for sum in right {
                while from < left.len() && left[from] < sum - upper {
                    from += 1;
                }
                while to < left.len() && left[to] <= sum - lower {
                    to += 1;
                }
                count += to - from;
            }
            block.sort();
        }
        half *= 2;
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
        state >> 20
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        (0..n)
                            .map(|_| match layout {
                                "small" => (next() % 2_001) as i32 - 1_000,
                                "positive" => (next() % 1_000) as i32 + 1,
                                _ => next() as i32,
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    let got = solve(black_box(nums), black_box(-1_000), black_box(1_000));
                    black_box(got);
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
    for layout in ["random", "small", "positive"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [("blocks", blocks as Solution)];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                // Kvadratno: 100.000 brojeva je pet milijardi sabiranja.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                // Spora merenja traju dovoljno i u manje krugova.
                let slow = matches!(name, "brute_force" | "sorted_list") && n >= 10_000;
                let ns = measure(solve, layout, n, if slow { 3 } else { 15 });
                println!("{layout:<8} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
