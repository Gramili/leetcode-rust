//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0256_paint_house --example bench`
//!
//! n je broj kuća (zadatak dozvoljava do 100), a cene su slučajne, od 1 do
//! 20. Svaki poziv dobija druge cene. Oslobađanje ulaza se ne meri: svaka
//! kuća je poseban mali `Vec`, i njihovo vraćanje bi sakrilo sam račun.
//!
//! `greedy` nije rešenje, jer ume da pogreši; meri se samo koliko često.

use leetcode_0256_paint_house::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 8] = [1, 2, 5, 10, 15, 20, 50, 100];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn price(&mut self) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        1 + ((self.0 >> 20) % 20) as i32
    }

    fn street(&mut self, n: usize) -> Vec<Vec<i32>> {
        (0..n)
            .map(|_| (0..3).map(|_| self.price()).collect())
            .collect()
    }
}

/// Medijana po pozivu, u nanosekundama.
fn measure(solve: Solution, slow: bool, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Sve što jedan krug oslobodi staje u odlaganje, 4.096 blokova.
    let batch = if slow { 3 } else { 4_000 / (n + 1) };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<_> = (0..batch).map(|_| random.street(n)).collect();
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

/// U svakoj kući najjeftinija boja koju prethodna nema.
fn greedy(costs: &[Vec<i32>]) -> i32 {
    let (mut last, mut total) = (3, 0);
    for house in costs {
        let color = (0..3).filter(|&c| c != last).min_by_key(|&c| house[c]);
        last = color.unwrap();
        total += house[last];
    }
    total
}

fn main() {
    let mut random = Random(0x9E37_79B9_7F4A_7C15);
    for n in [2, 5, 10, 100] {
        let (mut wrong, mut extra) = (0, 0.0);
        for _ in 0..100_000 {
            let costs = random.street(n);
            let bad = greedy(&costs);
            let best = leetcode_0256_paint_house::three_sums::min_cost(costs);
            wrong += usize::from(bad != best);
            extra += f64::from(bad) / f64::from(best) - 1.0;
        }
        println!(
            "pohlepno, n={n}: pogrešno {:.1} %, prosečno skuplje {:.1} %",
            wrong as f64 / 1e3,
            extra / 1e3
        );
    }

    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            // Trideset kuća je već preko milijardu i po bojenja.
            if name == "brute_force" && n > 20 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            // Jedno bojenje petnaest kuća već traje skoro pola milisekunde.
            let slow = name == "brute_force" && n >= 15;
            let ns = measure(solve, slow, n);
            println!("n={n:>4}  {name:<12} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = rows.join(",\n");
    std::fs::write(&path, format!("{{\n  \"random\": [\n{body}\n  ]\n}}\n"))
        .expect("upis bench.json");
    println!("-> {path}");
}
