//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0315_count_of_smaller_numbers_after_self --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Rasporedi: `random` su
//! slučajne vrednosti iz celog dozvoljenog opsega, `rising` isti takvi
//! uređeni rastuće, a `falling` opadajuće.
//!
//! `compressed` nije rešenje sa stranice: isto Fenvikovo stablo, ali nad
//! rednim brojevima različitih vrednosti (sažimanje koordinata).

use leetcode_0315_count_of_smaller_numbers_after_self::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];

fn compressed(nums: Vec<i32>) -> Vec<i32> {
    let mut known = nums.clone();
    known.sort_unstable();
    known.dedup();
    let mut tree = vec![0; known.len() + 1];
    let mut answer = vec![0; nums.len()];
    for (slot, x) in answer.iter_mut().zip(&nums).rev() {
        let below = known.partition_point(|y| y < x);
        let mut i = below;
        while i > 0 {
            *slot += tree[i];
            i &= i - 1;
        }
        let mut i = below + 1;
        while i < tree.len() {
            tree[i] += 1;
            i += i & i.wrapping_neg();
        }
    }
    answer
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % 20_001) as i32 - 10_000
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let rounds = if n > 10_000 { 7 } else { 15 };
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
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("compressed", compressed as Solution)])
            {
                // Kvadratno: 100.000 brojeva je pet milijardi poređenja.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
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
