//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0442_find_all_duplicates_in_an_array --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Rasporedi: `mixed` je
//! izmešan niz u kom se četvrtina od n vrednosti javlja dvaput, `none` je
//! izmešan bez ponavljanja, a `sorted` je `mixed`, unapred uređen.
//!
//! Još dva načina nisu rešenja sa stranice: `flip` je `sign_marks` bez
//! grananja, a `hash_set` tabela viđenih kao `HashSet`.

use leetcode_0442_find_all_duplicates_in_an_array::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;
const LAYOUTS: [&str; 3] = ["mixed", "none", "sorted"];
const OTHERS: [(&str, Solution); 2] = [("flip", flip), ("hash_set", hash_set)];

/// Svaki broj se upiše kao kandidat, a brojač poraste samo za drugi put.
fn flip(mut nums: Vec<i32>) -> Vec<i32> {
    let mut twice = vec![0; nums.len() / 2 + 1];
    let mut count = 0;
    for i in 0..nums.len() {
        let value = nums[i].abs();
        let mark = &mut nums[value as usize - 1];
        twice[count] = value;
        count += usize::from(*mark < 0);
        *mark = -*mark;
    }
    twice.truncate(count);
    twice
}

fn hash_set(nums: Vec<i32>) -> Vec<i32> {
    let mut seen = std::collections::HashSet::with_capacity(nums.len());
    nums.into_iter().filter(|&x| !seen.insert(x)).collect()
}

fn below(state: &mut u64, limit: usize) -> usize {
    *state ^= *state << 13;
    *state ^= *state >> 7;
    *state ^= *state << 17;
    ((*state >> 20) % limit as u64) as usize
}

fn shuffle(values: &mut [i32], state: &mut u64) {
    for i in (1..values.len()).rev() {
        values.swap(i, below(state, i + 1));
    }
}

fn input(layout: &str, n: usize, state: &mut u64) -> Vec<i32> {
    let mut values: Vec<i32> = (1..=n as i32).collect();
    shuffle(&mut values, state);
    if layout != "none" {
        let twice = n / 4;
        values.copy_within(..twice, n - twice);
        shuffle(&mut values, state);
    }
    if layout == "sorted" {
        values.sort_unstable();
    }
    values
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje se
/// ne mere, a svaki poziv dobija drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (100_000 / n).clamp(2, 500);
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) && calls < (2_000_000 / n).clamp(2, 10_000) {
                let batch: Vec<Vec<i32>> =
                    (0..size).map(|_| input(layout, n, &mut state)).collect();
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
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain(OTHERS) {
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>7}  {name:<11} {ns:>11.1} ns");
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
