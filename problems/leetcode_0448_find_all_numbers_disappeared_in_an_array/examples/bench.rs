//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0448_find_all_numbers_disappeared_in_an_array --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000). Rasporedi: `random` su
//! slučajni brojevi od 1 do n, pa ih oko 37 % nedostaje; `full` je izmešan
//! niz u kom ne nedostaje nijedan; `same` je n puta isti slučajan broj;
//! `sorted` je `random`, unapred uređen.
//!
//! Još dva načina nisu rešenja sa stranice: `push` je `sign_marks` koji
//! odgovor dodaje u nov `Vec`, a `table_reuse` tabela viđenih koja odgovor
//! piše u ulazni niz, kao `sign_marks`.

use leetcode_0448_find_all_numbers_disappeared_in_an_array::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;
const LAYOUTS: [&str; 4] = ["random", "full", "same", "sorted"];
const OTHERS: [(&str, Solution); 2] = [("push", push), ("table_reuse", table_reuse)];

fn push(mut nums: Vec<i32>) -> Vec<i32> {
    for i in 0..nums.len() {
        let place = nums[i].unsigned_abs() as usize - 1;
        nums[place] = -nums[place].abs();
    }
    let unmarked = (1..=nums.len() as i32).zip(&nums).filter(|(_, x)| **x > 0);
    unmarked.map(|(v, _)| v).collect()
}

fn table_reuse(mut nums: Vec<i32>) -> Vec<i32> {
    let mut seen = vec![false; nums.len()];
    for &x in &nums {
        seen[x as usize - 1] = true;
    }
    let mut count = 0;
    for (i, &there) in seen.iter().enumerate() {
        nums[count] = i as i32 + 1;
        count += usize::from(!there);
    }
    nums.truncate(count);
    nums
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
    if layout == "same" {
        return vec![1 + below(state, n) as i32; n];
    }
    if layout == "full" {
        let mut values: Vec<i32> = (1..=n as i32).collect();
        shuffle(&mut values, state);
        return values;
    }
    let mut values: Vec<i32> = (0..n).map(|_| 1 + below(state, n) as i32).collect();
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
