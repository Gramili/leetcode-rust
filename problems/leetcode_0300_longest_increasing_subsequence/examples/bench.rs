//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0300_longest_increasing_subsequence --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 2.500; 25.000 je preko toga).
//! Rasporedi: `random` su slučajni brojevi, `rising` je uređen niz u kom je
//! svaki deseti broj slučajan, a `falling` strogo opada.
//!
//! Još tri načina nisu rešenja sa stranice: `fenwick` je Fenwickovo stablo
//! najvećih dužina po vrednosti, `linear` su repovi bez binarne pretrage, a
//! `in_place` repove upisuje u početak samog ulaznog niza.

use leetcode_0300_longest_increasing_subsequence::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 20, 100, 1_000, 2_500, 25_000];

fn fenwick(nums: Vec<i32>) -> i32 {
    let mut values = nums.clone();
    values.sort_unstable();
    values.dedup();
    let mut best = vec![0; values.len() + 1];
    let mut longest = 0;
    for x in nums {
        let rank = values.partition_point(|&v| v < x);
        let (mut i, mut length) = (rank, 0);
        while i > 0 {
            length = length.max(best[i]);
            i &= i - 1;
        }
        length += 1;
        longest = longest.max(length);
        i = rank + 1;
        while i < best.len() {
            best[i] = length.max(best[i]);
            i += i & i.wrapping_neg();
        }
    }
    longest
}

fn linear(nums: Vec<i32>) -> i32 {
    let mut tails: Vec<i32> = Vec::new();
    for x in nums {
        match tails.iter().position(|&tail| tail >= x) {
            Some(at) => tails[at] = x,
            None => tails.push(x),
        }
    }
    tails.len() as i32
}

fn in_place(mut nums: Vec<i32>) -> i32 {
    let mut len = 0;
    for i in 0..nums.len() {
        let x = nums[i];
        // repova je najviše i, pa upis ne dira nepročitane brojeve
        let at = nums[..len].partition_point(|&tail| tail < x);
        nums[at] = x;
        len = len.max(at + 1);
    }
    len as i32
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
    let batch = (100_000 / n).clamp(1, 1_000);
    let rounds = if n > 10_000 { 5 } else { 15 };
    let mut samples: Vec<f64> = (0..rounds)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut nums: Vec<i32> =
                            (0..n).map(|_| below(20_001) as i32 - 10_000).collect();
                        if layout != "random" {
                            nums.sort_unstable();
                            for _ in 0..if layout == "rising" { n / 10 } else { 0 } {
                                nums[below(n)] = below(20_001) as i32 - 10_000;
                            }
                        }
                        if layout == "falling" {
                            nums.reverse();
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
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("fenwick", fenwick as Solution),
                ("linear", linear as Solution),
                ("in_place", in_place as Solution),
            ]) {
                // Eksponencijalno, na uređenom nizu već za 100 beskonačno dugo.
                if name == "take_or_skip" && n > 20 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<17} {ns:>13.1} ns");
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
