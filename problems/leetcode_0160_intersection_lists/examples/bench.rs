//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0160_intersection_lists --example bench`
//!
//! n je dužina liste A. Tri rasporeda:
//! - `none`: bez preseka, lista B ima n/2 čvorova;
//! - `random`: zajednički rep slučajne dužine, B ima do n svojih čvorova;
//! - `last`: presek je tek poslednji čvor, B ima n/2 čvorova.
//!
//! Gruba sila je kvadratna, pa se iznad 3.000 čvorova ne meri.

use leetcode_0160_intersection_lists::{SOLUTIONS, Solver, two_lists};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{CycleList, cycle_free};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 9] = [3, 10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000];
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

fn lists(layout: &str, n: usize, random: &mut Random) -> (CycleList, CycleList) {
    let (own_a, own_b, shared) = match layout {
        "none" => (n, (n / 2).max(1), 0),
        "last" => (n - 1, (n / 2).max(1), 1),
        _ => {
            let shared = 1 + random.below(n);
            (n - shared, random.below(n + 1), shared)
        }
    };
    let mut value = || random.below(100_000) as i32 + 1;
    let tail: Vec<i32> = (0..shared).map(|_| value()).collect();
    let list_a: Vec<i32> = (0..own_a).map(|_| value()).chain(tail.clone()).collect();
    let list_b: Vec<i32> = (0..own_b).map(|_| value()).chain(tail).collect();
    two_lists(&list_a, &list_b, own_a, own_b)
}

/// Medijana po pozivu, u nanosekundama. Pravljenje i oslobađanje lista
/// se ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačije liste.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa svaki krug dobija sličan raspored čvorova.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let pairs: Vec<(CycleList, CycleList)> =
                    (0..size).map(|_| lists(layout, n, &mut random)).collect();
                let given = pairs.to_vec();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for (a, b) in given {
                    results.push(solve(black_box(a), black_box(b)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
                // Duga lista bi se oslobađala rekurzivno; ovako ide petljom.
                for (a, b) in &pairs {
                    cycle_free(a);
                    cycle_free(b);
                }
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["none", "random", "last"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > 3_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<14} {ns:>11.1} ns");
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
