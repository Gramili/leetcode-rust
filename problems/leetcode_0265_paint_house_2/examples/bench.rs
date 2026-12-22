//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0265_paint_house_2 --example bench`
//!
//! n je broj boja. Zadatak dozvoljava od 2 do 20; veće vrednosti su tu da se
//! vidi rast. Kuća ima 100, koliko je najviše dozvoljeno. Rasporedi:
//! - `random`: cene su slučajne, od 1 do 20;
//! - `down`: u svakoj kući cene opadaju, pa je svaka boja novi najmanji zbir.
//!
//! Svaki poziv dobija druge cene. Oslobađanje memorije se ne meri: svaka kuća
//! je poseban mali `Vec`, i njihovo vraćanje bi sakrilo sam račun.
//!
//! `branches` nije rešenje sa stranice: to je `two_smallest` sa grananjem
//! `if ... else if` umesto `min` i `max`.

use leetcode_0265_paint_house_2::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 7] = [2, 3, 5, 10, 20, 100, 1_000];
const HOUSES: usize = 100;
const ROUNDS: usize = 15;

fn branches(costs: Vec<Vec<i32>>) -> i32 {
    let (mut first, mut second, mut owner) = (0, 0, usize::MAX);
    for house in &costs {
        let (mut low, mut next, mut at) = (i32::MAX, i32::MAX, usize::MAX);
        for (color, price) in house.iter().enumerate() {
            let sum = price + if color == owner { second } else { first };
            if sum < low {
                (next, low, at) = (low, sum, color);
            } else if sum < next {
                next = sum;
            }
        }
        (first, second, owner) = (low, next, at);
    }
    first
}

struct Random(u64);

impl Random {
    fn price(&mut self) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        1 + ((self.0 >> 20) % 20) as i32
    }

    fn street(&mut self, k: usize, down: bool) -> Vec<Vec<i32>> {
        (0..HOUSES)
            .map(|_| {
                let mut house: Vec<i32> = (0..k).map(|_| self.price()).collect();
                if down {
                    house.sort_unstable_by(|a, b| b.cmp(a));
                }
                house
            })
            .collect()
    }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, slow: bool, down: bool, k: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Sve što jedan krug oslobodi staje u odlaganje, 4.096 blokova.
    let batch = if slow { 1 } else { 19 };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<_> = (0..batch).map(|_| random.street(k, down)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for costs in inputs {
                        black_box(solve(black_box(costs)));
                    }
                    start.elapsed()
                });
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["random", "down"] {
        let mut rows = Vec::new();
        for k in SIZES {
            let mut fields = vec![format!("\"n\": {k}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("branches", branches as Solution)])
            {
                let ns = measure(solve, k >= 1_000, layout == "down", k);
                println!("{layout:<6} k={k:>5}  {name:<13} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
