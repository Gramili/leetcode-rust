//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0403_frog_jump --example bench`
//!
//! n je broj kamenova (zadatak dozvoljava do 2000). Rasporedi:
//! - `dense`: kamenje na 0, 1, 2, ..., a poslednji je nedostižan;
//! - `ramp`: razmaci rastu do √(n/2), pa gusto, i poslednji nedostižan;
//! - `yes`: put postoji, sa slučajnim skokovima, uz isto toliko kamenova
//!   razbacanih između;
//! - `line`: 0, 1, 2, ..., n - 1, i put postoji.
//!
//! Kod prva dva se u svakom pozivu izbaci nekoliko slučajnih kamenova, da
//! ulazi ne budu isti. `sets` nije rešenje sa stranice: to je uobičajen
//! oblik sa heš skupom skokova za svaki kamen.

use leetcode_0403_frog_jump::{SOLUTIONS, Solution, ramp_then_dense};
use std::collections::{HashMap, HashSet};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 20, 30, 40, 100, 500, 2_000];
const ROUNDS: usize = 11;

fn sets(stones: Vec<i32>) -> bool {
    let mut jumps: HashMap<i32, HashSet<i32>> =
        stones.iter().map(|&s| (s, HashSet::new())).collect();
    jumps.get_mut(&0).expect("prvi kamen").insert(0);
    for &s in &stones {
        for jump in jumps[&s].clone() {
            for next in jump - 1..=jump + 1 {
                if next < 1 {
                    continue;
                }
                let to = s.checked_add(next).and_then(|to| jumps.get_mut(&to));
                if let Some(set) = to {
                    set.insert(next);
                }
            }
        }
    }
    !jumps[&stones[stones.len() - 1]].is_empty()
}

fn build(layout: &str, n: usize, below: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
    match layout {
        "dense" | "ramp" => {
            let spare = 1 + n / 100;
            let ramp = if layout == "ramp" {
                (n as f64 / 2.0).sqrt() as usize
            } else {
                0
            };
            let mut stones = ramp_then_dense(n + spare, ramp);
            for _ in 0..spare {
                let at = ramp + 2 + below(stones.len() - ramp - 3);
                stones.remove(at);
            }
            stones
        }
        "line" => (0..n as i32).collect(),
        _ => {
            // put kroz pola kamenova, pa kamenje razbacano između
            let (mut stones, mut place, mut jump) = (vec![0, 1], 1, 1);
            while stones.len() < (n / 2).max(2) {
                jump = (jump + below(3) as i32 - 1).clamp(2, 40);
                if place == 1 {
                    jump = 2;
                }
                place += jump;
                stones.push(place);
            }
            let mut used: HashSet<i32> = stones.iter().copied().collect();
            while stones.len() < n {
                let extra = 2 + below(place as usize) as i32;
                if extra < place && used.insert(extra) {
                    stones.push(extra);
                } else if used.len() as i32 > place {
                    // sva mesta su popunjena: produži put
                    place += jump;
                    used.insert(place);
                    stones.push(place);
                }
            }
            stones.sort_unstable();
            stones
        }
    }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let inputs: Vec<Vec<i32>> = (0..64).map(|_| build(layout, n, &mut below)).collect();
    let mut calls_per_round = 1;
    // koliko poziva staje u oko tri milisekunde
    loop {
        let start = Instant::now();
        for i in 0..calls_per_round {
            black_box(solve(black_box(inputs[i % inputs.len()].clone())));
        }
        if start.elapsed() > Duration::from_millis(3) {
            break;
        }
        calls_per_round *= 2;
    }
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let start = Instant::now();
            for i in 0..calls_per_round {
                black_box(solve(black_box(inputs[i % inputs.len()].clone())));
            }
            start.elapsed().as_nanos() as f64 / calls_per_round as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["dense", "ramp", "yes", "line"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("sets", sets as Solution)]) {
                // Eksponencijalno, osim kad je put nađen iz prve.
                if name == "plain_recursion" && n > 40 && layout != "line" {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<16} {ns:>13.1} ns");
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
