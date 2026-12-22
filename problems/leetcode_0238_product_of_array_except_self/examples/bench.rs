//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0238_product_of_array_except_self --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Brojevi su 1 i -1, uz
//! najviše pet većih, da svaki odgovor stane u i32. Rasporedi: `plain` je
//! bez nule, a `zero` ima jednu nulu na slučajnom mestu.
//!
//! Još dva načina nisu rešenja sa stranice: `division` je ukupan proizvod,
//! podeljen svakim brojem (zadatak to zabranjuje), a `one_loop` je
//! `in_place` sa oba smera u istoj petlji.

use leetcode_0238_product_of_array_except_self::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

fn division(nums: Vec<i32>) -> Vec<i32> {
    let zeros = nums.iter().filter(|x| **x == 0).count();
    let others = nums
        .iter()
        .filter(|x| **x != 0)
        .fold(1_i64, |p, &x| p * i64::from(x));
    nums.iter()
        .map(|&x| match (zeros, x) {
            (0, _) => (others / i64::from(x)) as i32,
            (1, 0) => others as i32,
            _ => 0,
        })
        .collect()
}

fn one_loop(nums: Vec<i32>) -> Vec<i32> {
    let n = nums.len();
    let mut answer = vec![1_i32; n];
    let (mut left, mut right) = (1_i32, 1_i32);
    for i in 0..n {
        answer[i] = answer[i].wrapping_mul(left);
        left = left.wrapping_mul(nums[i]);
        let j = n - 1 - i;
        answer[j] = answer[j].wrapping_mul(right);
        right = right.wrapping_mul(nums[j]);
    }
    answer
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
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut nums: Vec<i32> = (0..n).map(|_| 1 - 2 * below(2) as i32).collect();
                        for _ in 0..5 {
                            nums[below(n)] = 2 + below(29) as i32;
                        }
                        if layout == "zero" {
                            nums[below(n)] = 0;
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
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["plain", "zero"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("division", division as Solution),
                ("one_loop", one_loop as Solution),
            ]) {
                // Kvadratno: 100.000 brojeva je deset milijardi koraka.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
