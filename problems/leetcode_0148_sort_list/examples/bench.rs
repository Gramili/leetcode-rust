//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0148_sort_list --example bench`
//!
//! Tri rasporeda ulaza, gde je n dužina liste, a vrednosti su od
//! −100.000 do 100.000, kako zadatak garantuje:
//! - `random`: nasumične vrednosti;
//! - `nearly`: skoro uređeno, svaka vrednost je najviše nekoliko mesta
//!   daleko od svog mesta;
//! - `reversed`: opadajuće.

use leetcode_0148_sort_list::{SOLUTIONS, Solver, free};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::list_from;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 3_000, 10_000, 50_000];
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

fn values(layout: &str, n: usize, random: &mut Random) -> Vec<i32> {
    // Razmak između susednih vrednosti, da i 50.000 stane u opseg.
    let step = (200_000 / n.max(1)).max(1) as i32;
    (0..n as i32)
        .map(|i| match layout {
            "random" => random.below(200_001) as i32 - 100_000,
            // Rastuće, plus šum od nekoliko koraka: mesta se malo izmešaju.
            "nearly" => (-100_000 + i * step + random.below(4 * step as usize) as i32).min(100_000),
            _ => 100_000 - i * step,
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere. Rezultat se oslobađa čvor po čvor, jer bi
/// podrazumevano, rekurzivno oslobađanje duge liste moglo da prepuni stack.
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
                // prošlom krugu, pa nove liste dobiju uredne čvorove.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                let batch: Vec<_> = (0..size)
                    .map(|_| list_from(&values(layout, n, &mut random)))
                    .collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for list in batch {
                    results.push(solve(black_box(list)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(&results);
                results.into_iter().for_each(free);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["random", "nearly", "reversed"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<9} n={n:>6}  {name:<17} {ns:>12.1} ns");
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
