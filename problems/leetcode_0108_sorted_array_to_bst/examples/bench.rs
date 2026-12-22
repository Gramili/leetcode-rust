//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0108_sorted_array_to_bst --example bench`
//!
//! Posao zavisi samo od dužine niza, a ne od vrednosti, pa je raspored
//! jedan. Zadatak dozvoljava do 10.000 elemenata.

use leetcode_0108_sorted_array_to_bst::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 8] = [1, 3, 10, 30, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 21;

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

/// Medijana po pozivu, u nanosekundama. Pravljenje nizova i oslobađanje
/// stabala se ne mere, a oslobađanje ulaznog niza je deo svakog rešenja.
fn measure(solve: Solver, n: usize) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let size = (20_000 / n).clamp(1, 256);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) && calls < 20_000 {
                // Veliki zahtev natera alokator da spoji komade oslobođene u
                // prošlom krugu, pa su čvorovi uvek jednako uredno složeni.
                drop(black_box(Vec::<u8>::with_capacity(100_000)));
                // Dužine se malo razlikuju, da procesor ne bi naučio napamet
                // gde se rekurzija završava. Prosek je n.
                let batch: Vec<Vec<i32>> = (0..size)
                    .map(|_| {
                        let spread = n / 10;
                        let length = n - spread + random.below(2 * spread + 1);
                        let start = random.below(1_000) as i32 - 10_000;
                        (start..).take(length).collect()
                    })
                    .collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for nums in batch {
                    results.push(solve(black_box(nums)));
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
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = in_fresh_process(&format!("{n}/{name}"), || measure(solve, n));
            println!("n={n:>7}  {name:<12} {ns:>12.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"any\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
