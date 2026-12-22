//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0156_upside_down_tree --example bench`
//!
//! n je dužina leve grane. Zadatak dozvoljava do 10 čvorova, a veće
//! grane pokazuju kako rešenja rastu. Dva oblika:
//! - `full`: svaki čvor grane osim dna ima desni list (2n − 1 čvorova);
//! - `random`: desni list ima otprilike svaki drugi čvor grane.

use leetcode_0156_upside_down_tree::{SOLUTIONS, Solver, free_tree, spine_tree};
use leetcode_types::Tree;
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 5, 10, 30, 100, 1_000, 3_000];
const ROUNDS: usize = 15;

/// Niz nasumičnih brojeva; isto seme daje iste ulaze svim rešenjima.
struct Random(u64);

impl Random {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as usize
    }
}

fn grow(layout: &str, n: usize, random: &mut Random) -> Tree {
    let spine: Vec<i32> = (0..n).map(|_| random.below(10) as i32 + 1).collect();
    let rights: Vec<Option<i32>> = (1..n)
        .map(|_| match layout {
            "full" => Some(random.below(10) as i32 + 1),
            _ => (random.below(2) == 0).then(|| random.below(10) as i32 + 1),
        })
        .collect();
    spine_tree(&spine, &rights)
}

/// Medijana po pozivu, u nanosekundama. Rešenje menja stablo, pa svaki
/// poziv dobija novo; pravljenje i oslobađanje se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije stablo.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(6) && calls < 40_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let trees: Vec<Tree> = (0..size).map(|_| grow(layout, n, &mut random)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for tree in trees {
                    results.push(solve(black_box(tree)));
                }
                spent += start.elapsed();
                calls += size as u32;
                // Duga grana bi se rekurzivno oslobađala; ovde ide petljom.
                black_box(&results);
                results.into_iter().for_each(free_tree);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["full", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<17} {ns:>11.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
