//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0325_maximum_size_subarray_sum_equals_k --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 200.000), a k je 7. Rasporedi:
//! `random` su brojevi od -10.000 do 10.000, `steps` samo -1, 0 i 1, pa se
//! isti zbirovi često ponavljaju, a `positive` od 1 do 10.000, pa su
//! prefiksni zbirovi već uređeni.
//!
//! `fast_hasher` nije rešenje sa stranice: isto što i `first_seen`, ali mapa
//! umesto podrazumevane heš funkcije ima jedno množenje.

use leetcode_0325_maximum_size_subarray_sum_equals_k::{SOLUTIONS, Solution};
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [10, 100, 1_000, 10_000, 200_000];
const ROUNDS: usize = 15;

#[derive(Default)]
struct Mix(u64);

impl Hasher for Mix {
    fn finish(&self) -> u64 {
        self.0
    }
    fn write(&mut self, _: &[u8]) {
        unreachable!("ključevi su samo i32")
    }
    fn write_i32(&mut self, x: i32) {
        let mixed = u64::from(x as u32).wrapping_mul(0x9E37_79B9_7F4A_7C15);
        self.0 = mixed.rotate_left(32);
    }
}

fn fast_hasher(nums: Vec<i32>, k: i32) -> i32 {
    let mix = BuildHasherDefault::<Mix>::default();
    let mut first = HashMap::with_capacity_and_hasher(nums.len() + 1, mix);
    first.insert(0, 0);
    let (mut sum, mut best) = (0, 0);
    for (x, at) in nums.into_iter().zip(1..) {
        sum += x;
        first.entry(sum).or_insert(at);
        let start = sum.checked_sub(k).and_then(|rest| first.get(&rest));
        if let Some(start) = start {
            best = best.max(at - start);
        }
    }
    best
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        (0..n)
                            .map(|_| match layout {
                                "steps" => below(3) - 1,
                                "positive" => below(10_000) + 1,
                                _ => below(20_001) - 10_000,
                            })
                            .collect()
                    })
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums), black_box(7)));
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
    for layout in ["random", "steps", "positive"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = [("fast_hasher", fast_hasher as Solution)];
            for (name, solve) in SOLUTIONS.into_iter().chain(extra) {
                // Kvadratno: 200.000 brojeva je dvadeset milijardi sabiranja.
                if name == "brute_force" && n > 10_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, layout, n);
                println!("{layout:<8} n={n:>7}  {name:<16} {ns:>13.1} ns");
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
