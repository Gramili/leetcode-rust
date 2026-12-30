//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0349_intersection_of_two_arrays --example bench`
//!
//! n je dužina drugog niza (zadatak dozvoljava do 1.000), a vrednosti su od 0
//! do 1000. Ulazi:
//! - `random`: oba niza su iste dužine, slučajni;
//! - `disjoint`: iste dužine, u prvom samo parni, u drugom samo neparni;
//! - `short`: prvi niz ima 10 brojeva;
//! - `sorted`: iste dužine, oba već uređena.

use leetcode_0349_intersection_of_two_arrays::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

#[path = "support/delayed_free.rs"]
mod delayed_free;
use delayed_free::{DelayedFree, without_free};

#[global_allocator]
static ALLOCATOR: DelayedFree = DelayedFree;

const SIZES: [usize; 3] = [10, 100, 1_000];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn numbers(n: usize, random: &mut Random) -> Vec<i32> {
    (0..n).map(|_| random.below(1_001) as i32).collect()
}

fn input(layout: &str, n: usize, random: &mut Random) -> (Vec<i32>, Vec<i32>) {
    let m = if layout == "short" { 10 } else { n };
    let (mut a, mut b) = (numbers(m, random), numbers(n, random));
    match layout {
        "disjoint" => {
            a.iter_mut().for_each(|x| *x &= !1);
            b.iter_mut().for_each(|x| *x = (*x | 1).min(999));
        }
        "sorted" => {
            a.sort_unstable();
            b.sort_unstable();
        }
        _ => {}
    }
    (a, b)
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv dobija drugačiji niz.
/// Pravljenje ulaza i oslobađanje memorije se ne mere.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let size = (20_000 / n).clamp(4, 500);
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let batch: Vec<_> = (0..size).map(|_| input(layout, n, &mut random)).collect();
                spent += without_free(|| {
                    let start = Instant::now();
                    for (a, b) in batch {
                        black_box(solve(black_box(a), black_box(b)));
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
    for layout in ["random", "disjoint", "short", "sorted"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, layout, n);
                println!("{layout:<12} n={n:>7}  {name:<12} {ns:>13.1} ns");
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
