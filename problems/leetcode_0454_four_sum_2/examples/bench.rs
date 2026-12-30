//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0454_four_sum_2 --example bench`
//!
//! n je dužina svakog od četiri niza (zadatak dozvoljava do 200). Rasporedi:
//! - `wide`: nasumični brojevi iz celog opsega, pa su zbirovi parova skoro
//!   svi različiti;
//! - `narrow`: nasumični brojevi od -100 do 100, pa se zbirovi ponavljaju;
//! - `equal`: sve nule, dakle jedan jedini zbir.
//!
//! Još dva načina nisu rešenja sa stranice nego oblici izabranog:
//! `std_hash` je sa podrazumevanom heš funkcijom, a `by_offset` umesto
//! heširanja broji po mestu `zbir - najmanji`, kad je raspon zbirova do
//! 16 · n², a inače zove izabrano.

use leetcode_0454_four_sum_2::{SOLUTIONS, Solution, pair_sums};
use std::collections::HashMap;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [3, 10, 30, 50, 100, 200];
const ROUNDS: usize = 11;

fn std_hash(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {
    let mut pairs: HashMap<i32, i32> = HashMap::with_capacity(nums1.len() * nums2.len());
    for a in &nums1 {
        for b in &nums2 {
            *pairs.entry(a + b).or_insert(0) += 1;
        }
    }
    let mut count = 0;
    for c in &nums3 {
        for d in &nums4 {
            count += pairs.get(&-(c + d)).unwrap_or(&0);
        }
    }
    count
}

fn by_offset(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {
    let ends = |x: &[i32]| {
        x.iter()
            .fold((i32::MAX, i32::MIN), |(l, h), &v| (l.min(v), h.max(v)))
    };
    let ((l1, h1), (l2, h2)) = (ends(&nums1), ends(&nums2));
    let (low, span) = (l1 + l2, (h1 + h2 - l1 - l2) as usize + 1);
    if span > 16 * nums1.len() * nums2.len() {
        return pair_sums::four_sum_count(nums1, nums2, nums3, nums4);
    }
    let mut pairs = vec![0_i32; span];
    for a in &nums1 {
        for b in &nums2 {
            pairs[(a + b - low) as usize] += 1;
        }
    }
    let mut count = 0;
    for c in &nums3 {
        for d in &nums4 {
            // Zbir van raspona, i s jedne i s druge strane, nema para.
            count += pairs.get((-(c + d) - low) as usize).unwrap_or(&0);
        }
    }
    count
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačije nizove.
fn measure(name: &str, solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let top: i64 = match layout {
        "wide" => 1 << 28,
        "narrow" => 100,
        _ => 0,
    };
    // Dve spore petlje dobijaju po jedan ulaz, jer traju i do 0,1 s.
    let slow = name == "brute_force" || name == "three_loops";
    let most = if slow { 200 / n } else { 20_000 / (n * n) };
    let batch = most.clamp(1, 500);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<[Vec<i32>; 4]> = (0..batch)
                    .map(|_| {
                        [(); 4].map(|()| {
                            (0..n)
                                .map(|_| {
                                    state ^= state << 13;
                                    state ^= state >> 7;
                                    state ^= state << 17;
                                    ((state >> 20) as i64 % (2 * top + 1) - top) as i32
                                })
                                .collect()
                        })
                    })
                    .collect();
                let start = Instant::now();
                for [a, b, c, d] in inputs {
                    black_box(solve(black_box(a), b, c, d));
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
    for layout in ["wide", "narrow", "equal"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("std_hash", std_hash as Solution),
                ("by_offset", by_offset as Solution),
            ]) {
                // Za 200 brojeva ima 1,6 milijardi četvorki.
                if name == "brute_force" && n > 100 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, solve, layout, n);
                println!("{layout:<6} n={n:>4}  {name:<12} {ns:>13.1} ns");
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
