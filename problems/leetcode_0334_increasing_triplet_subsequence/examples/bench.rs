//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0334_increasing_triplet_subsequence --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 500.000). Rasporedi:
//! - `falling`: strogo opada, pa trojke nema i čita se ceo niz;
//! - `mixed`: dva opadajuća niza slučajno isprepletana; trojke opet nema,
//!   ali se ne može pogoditi kojoj će granici pripasti sledeći broj;
//! - `random`: slučajni brojevi, trojka se nađe posle nekoliko članova.
//!
//! `two_arrays` i `tails` nisu rešenja sa stranice: prvi je `largest_after`
//! sa dva niza umesto jednog, a drugi opšti oblik sa nizom repova za k = 3.

use leetcode_0334_increasing_triplet_subsequence::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 500_000];
const ROUNDS: usize = 15;

fn two_arrays(nums: Vec<i32>) -> bool {
    let n = nums.len();
    let mut before = vec![i32::MAX; n];
    let mut after = vec![i32::MIN; n];
    for i in 1..n {
        before[i] = before[i - 1].min(nums[i - 1]);
    }
    for i in (1..n).rev() {
        after[i - 1] = after[i].max(nums[i]);
    }
    (0..n).any(|i| before[i] < nums[i] && nums[i] < after[i])
}

fn tails(nums: Vec<i32>) -> bool {
    let mut tails = Vec::with_capacity(3);
    for x in nums {
        let at = tails.iter().take_while(|t| **t < x).count();
        match tails.get_mut(at) {
            Some(tail) => *tail = x,
            None => tails.push(x),
        }
        if tails.len() == 3 {
            return true;
        }
    }
    false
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
    // Kod slučajnih je poziv kratak, a pravljenje ulaza dugo.
    let least = Duration::from_micros(if layout == "random" { 100 } else { 3_000 });
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < least {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let shift = below(1_000) as i32;
                        (0..n as i32)
                            .map(|i| match layout {
                                "falling" => shift - i,
                                "mixed" => shift - i + 1_000_000 * below(2) as i32,
                                _ => below(1 << 30) as i32,
                            })
                            .collect()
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
    for layout in ["falling", "mixed", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Odgovor stigne posle nekoliko članova, a pravljenje ulaza traje.
            if layout == "random" && n > 10_000 {
                continue;
            }
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("two_arrays", two_arrays as Solution),
                ("tails", tails as Solution),
            ]) {
                // Kvadratno kad trojke nema: preko 10.000 predugo traje.
                if name == "every_middle" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>6}  {name:<13} {ns:>13.1} ns");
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
