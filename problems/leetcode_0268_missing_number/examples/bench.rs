//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0268_missing_number --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 10.000). Rasporedi: `shuffled`
//! je izmešan niz sa slučajnom rupom, `sorted` uređen sa slučajnom rupom, a
//! `shifted` je 1, 2, ..., n, dakle uređen bez nule.
//!
//! `half` nije rešenje sa stranice: binarna pretraga, samo za uređene.

use leetcode_0268_missing_number::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

fn half(nums: Vec<i32>) -> i32 {
    let (mut low, mut high) = (0, nums.len());
    while low < high {
        let middle = (low + high) / 2;
        if nums[middle] as usize == middle {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    low as i32
}

fn inputs(layout: &str, n: usize, count: usize, state: &mut u64) -> Vec<Vec<i32>> {
    let mut below = |limit: usize| {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 20) % limit as u64) as usize
    };
    (0..count)
        .map(|_| {
            let gap = if layout == "shifted" { 0 } else { below(n + 1) };
            let mut nums: Vec<i32> = (0..=n as i32).filter(|&v| v != gap as i32).collect();
            if layout == "shuffled" {
                for i in (1..n).rev() {
                    nums.swap(i, below(i + 1));
                }
            }
            nums
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje se
/// ne mere: kod kratkih nizova duže traju od samih rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let size = (30_000 / n).clamp(4, 500);
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) && calls < (4_000_000 / n).min(20_000) {
                let batch = inputs(layout, n, size, &mut state);
                spent += without_free(|| {
                    let start = Instant::now();
                    for nums in batch {
                        black_box(solve(black_box(nums)));
                    }
                    start.elapsed()
                });
                calls += size;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["shuffled", "sorted", "shifted"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("half", half as Solver)]) {
                // Binarna pretraga na izmešanom nizu ne daje odgovor.
                if name == "half" && layout == "shuffled" {
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<11} {ns:>11.1} ns");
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
