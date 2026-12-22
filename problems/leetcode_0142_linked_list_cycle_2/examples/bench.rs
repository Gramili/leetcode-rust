//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0142_linked_list_cycle_2 --example bench`
//!
//! Tri rasporeda ulaza, gde je n broj čvorova:
//! - `none`: lista bez kruga;
//! - `whole`: poslednji čvor pokazuje na prvi, pa je cela lista krug;
//! - `random`: poslednji čvor pokazuje na slučajno izabran čvor.

use leetcode_0142_linked_list_cycle_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::{CycleList, cycle_free, cycle_list_from};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [3, 10, 30, 100, 300, 1_000, 3_000, 10_000];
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

fn list(layout: &str, n: usize, random: &mut Random) -> CycleList {
    let values: Vec<i32> = (0..n)
        .map(|_| random.below(200_001) as i32 - 100_000)
        .collect();
    let pos = match layout {
        "none" => -1,
        "whole" => 0,
        _ => random.below(n) as i32,
    };
    cycle_list_from(&values, pos)
}

/// Medijana po pozivu, u nanosekundama. Pravljenje i raskidanje liste se
/// ne mere.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačiju listu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa svaki krug dobija sličan raspored čvorova.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let lists: Vec<CycleList> =
                    (0..size).map(|_| list(layout, n, &mut random)).collect();
                let given: Vec<CycleList> = lists.to_vec();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for head in given {
                    results.push(solve(black_box(head)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
                // Veze su jake: bez raskidanja krug nikad ne bi nestao.
                lists.iter().for_each(cycle_free);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["none", "whole", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<7} n={n:>6}  {name:<9} {ns:>11.1} ns");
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
