//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0031_next_permutation --example bench`
//!
//! Tri rasporeda ulaza, sa vrednostima od 0 do 100 kao u zadatku:
//! - `random`: nasumičan niz, pa se menja samo nekoliko mesta na kraju;
//! - `long_tail`: posle prvog broja sve opada, pa se menja ceo niz;
//! - `last`: ceo niz opada, dakle poslednji redosled.

use leetcode_0031_next_permutation::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [3, 5, 10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;
/// Gruba sila već za 10 brojeva obilazi 3,6 miliona redosleda.
const ALL_ORDERS_LIMIT: usize = 10;

/// `seed` je različit za svaki niz, da procesor ne nauči grananja napamet.
fn input(layout: &str, n: usize, seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let mut next = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    let mut nums: Vec<i32> = (0..n).map(|_| next(101)).collect();
    if layout != "random" {
        nums.sort_unstable_by(|a, b| b.cmp(a));
    }
    if layout == "long_tail" {
        // Na početak ide neki od manjih brojeva.
        let at = n / 2 + next((n - n / 2) as u64) as usize;
        let first = nums.remove(at);
        nums.insert(0, first);
    }
    nums
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// niza se ne mere. Meri se prolaz kroz mnogo nizova odjednom, jer bi samo
/// čitanje sata trajalo duže od jednog kratkog poziva.
fn measure(solve: Solver, inputs: &[Vec<i32>]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let mut batch = inputs.to_vec();
                let start = Instant::now();
                for nums in &mut batch {
                    solve(black_box(nums));
                }
                spent += start.elapsed();
                black_box(batch);
                calls += inputs.len() as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "long_tail", "last"] {
        let mut rows = Vec::new();
        for n in SIZES {
            // Ukupno oko 100.000 brojeva, a najmanje tri niza.
            let count = (100_000 / n).clamp(3, 2_000) as u64;
            let inputs: Vec<_> = (0..count).map(|seed| input(layout, n, seed)).collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "all_orders" && n > ALL_ORDERS_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let some = if name == "all_orders" && n > 5 {
                    1
                } else {
                    inputs.len()
                };
                let ns = measure(solve, &inputs[..some]);
                println!("{layout:<9} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
