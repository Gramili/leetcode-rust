//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0228_summary_ranges --example bench`
//!
//! n je broj elemenata. Zadatak dozvoljava do 20; veći nizovi pokazuju kako
//! vreme raste. Tri rasporeda:
//! - `short`: opsezi od 1 do 5 brojeva;
//! - `singles`: nijedan broj nema suseda, najviše teksta;
//! - `long`: tri opsega, bez obzira na n.
//!
//! Deo `borders` je isti prolaz kao `walk`, ali bez pravljenja teksta: iz
//! njega se vidi koliko vremena odlazi na sam tekst.

use leetcode_0228_summary_ranges::{SOLUTIONS, walk};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 20, 100, 1_000, 10_000, 100_000];
const LAYOUTS: [&str; 3] = ["short", "singles", "long"];
const ROUNDS: usize = 15;

/// Prolaz iz `walk`, ali opseg ostaje par brojeva.
fn borders(nums: Vec<i32>) -> Vec<(i32, i32)> {
    let mut ranges = Vec::new();
    let mut start = 0;
    for end in 1..=nums.len() {
        if end < nums.len() && nums[end - 1] + 1 == nums[end] {
            continue;
        }
        ranges.push((nums[start], nums[end - 1]));
        start = end;
    }
    ranges
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure<R>(solve: impl Fn(Vec<i32>) -> R, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) % limit
    };
    let mut input = || -> Vec<i32> {
        let mut x = next(1_000_000_000) as i32 - 500_000_000;
        let mut left = 0;
        (0..n)
            .map(|_| {
                if left == 0 {
                    // Nov opseg: rupa, pa njegova dužina.
                    x += 1 + next(4) as i32;
                    left = match layout {
                        "short" => 1 + next(5) as usize,
                        "singles" => 1,
                        _ => n / 3 + 1,
                    };
                }
                left -= 1;
                x += 1;
                x
            })
            .collect()
    };
    let batch = (100_000 / n).clamp(1, 2_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                let inputs: Vec<Vec<i32>> = (0..batch).map(|_| input()).collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(nums));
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
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>7}  {name:<11} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Sa tekstom i bez njega, jedno za drugim, da takt procesora bude isti.
    let mut rows = Vec::new();
    for n in [20, 10_000] {
        let mut fields = vec![format!("\"n\": {n}")];
        for layout in LAYOUTS {
            let (pairs, text) = (
                measure(borders, layout, n),
                measure(walk::summary_ranges, layout, n),
            );
            println!("{layout:<8} n={n:>7}  bez teksta {pairs:>10.1} ns, sa njim {text:>10.1} ns");
            fields.push(format!("\"{layout}\": [{pairs:.1}, {text:.1}]"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    sections.push(format!("  \"borders\": [\n{}\n  ]", rows.join(",\n")));
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
