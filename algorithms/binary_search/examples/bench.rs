//! Meri oba rešenja i `slice::binary_search`, i upisuje `bench.json`.
//! `cargo run --release -p algo_binary_search --example bench`
//!
//! Svaki poziv traži drugu, slučajnu vrednost. Kad bi se stalno tražila ista,
//! procesor bi grananje naučio napamet i binarna pretraga bi izgledala brža.
//! Vrednosti u nizu su parne, pa neparan broj sigurno nije u njemu.

use algo_binary_search::SOLUTIONS;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const TARGETS: usize = 1024;
const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga.
const ROUND: Duration = Duration::from_millis(8);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
struct Random(u64);

impl Random {
    fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % n as u64) as usize
    }
}

/// Medijana po krugu, u nanosekundama. Sat se čita oko celog kruga, a ne oko
/// poziva, pa se broj ponavljanja udvostručuje dok krug ne traje bar `ROUND`.
fn measure(mut round: impl FnMut()) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let mut times = 1u32;
            loop {
                let start = Instant::now();
                for _ in 0..times {
                    round();
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(times);
                }
                times *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

/// Ista pretraga iz standardne biblioteke, sa istim potpisom kao naša rešenja.
fn std_search(nums: &[i32], target: i32) -> i32 {
    nums.binary_search(&target).map_or(-1, |i| i as i32)
}

fn main() {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut sections = Vec::new();
    for (layout, odd) in [("ima", 0), ("nema", 1)] {
        let mut rows = Vec::new();
        for n in SIZES {
            let nums: Vec<i32> = (0..n as i32).map(|k| 2 * k).collect();
            let targets: Vec<i32> = (0..TARGETS)
                .map(|_| 2 * random.below(n) as i32 + odd)
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("std", std_search as _)]) {
                let ns = measure(|| {
                    for &t in &targets {
                        black_box(solve(black_box(&nums), t));
                    }
                }) / TARGETS as f64;
                println!("{layout:<6} n={n:>9}  {name:<14} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja projekta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
