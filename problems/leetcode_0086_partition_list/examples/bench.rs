//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0086_partition_list --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina liste, a x = 0:
//! - `random`: nasumične vrednosti, pa je polovina čvorova manja od x;
//! - `small`: svi su manji od x, i lista se ne menja;
//! - `runs`: naizmenično po dvadeset malih i dvadeset velikih.

use leetcode_0086_partition_list::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::list_from;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [3, 10, 30, 100, 200, 1_000, 10_000];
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

/// Vrednosti od -100 do 99; granica je nula.
fn values(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    (0..n)
        .map(|i| {
            let size = random.below(100) as i32;
            let small = match layout {
                "random" => random.below(2) == 0,
                "small" => true,
                _ => i / 20 % 2 == 0,
            };
            if small { -1 - size } else { size }
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje pomoćnih nizova jeste deo rešenja.
fn measure(solve: Solver, layout: &str, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    // Svaki poziv u grupi dobija drugačiju listu, da procesor ne bi naučio
    // napamet kuda grananja idu.
    let size = 256.min(1 + 20_000 / n);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu. Inače kratke liste dobiju razbacane čvorove, a
                // duge uredne, pa dužine ne mogu da se porede.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size)
                    .map(|_| list_from(&values(layout, n, &mut random)))
                    .collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for list in batch {
                    results.push(solve(black_box(list), black_box(0)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "small", "runs"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<15} {ns:>11.1} ns");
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
