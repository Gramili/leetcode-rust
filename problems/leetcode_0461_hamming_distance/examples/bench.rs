//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0461_hamming_distance --example bench`
//!
//! `n` je broj mesta na kojima se dva broja razlikuju, a vreme je za jedan
//! par. Rasporedi: tačno n razlika na slučajnim mestima, od 0 do n razlika
//! izmešano, i n razlika na najnižim mestima.
//!
//! `popcnt` nije rešenje sa stranice, nego isti račun sa naredbom POPCNT.
//! Program se prevodi za obične x86-64 procesore, pa prevodilac tu naredbu
//! sam ne koristi; ovde je zato upisana ručno.

use leetcode_0461_hamming_distance::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 8] = [1, 2, 4, 8, 12, 16, 24, 31];
const ROUNDS: usize = 15;
/// Koliko se parova obradi između dva čitanja sata.
const WORK: usize = 50_000;

#[cfg(target_arch = "x86_64")]
fn popcnt(x: i32, y: i32) -> i32 {
    let mut count = x ^ y;
    // SAFETY: naredba menja samo jedan registar i zastavice, a `main`
    // proverava da je procesor ima.
    unsafe {
        std::arch::asm!("popcnt {0:e}, {0:e}", inout(reg) count, options(pure, nomem, nostack))
    };
    count
}

struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 >> 20
    }

    fn below(&mut self, limit: u32) -> u32 {
        self.next() as u32 % limit
    }

    /// Broj od 31 bita sa tačno `ones` jedinica na slučajnim mestima.
    fn scattered(&mut self, ones: u32) -> i32 {
        let (mut x, mut left) = (0, ones);
        for place in 0..31 {
            // mesto dobija jedinicu sa verovatnoćom left / preostalih mesta
            if self.below(31 - place) < left {
                x |= 1 << place;
                left -= 1;
            }
        }
        x
    }
}

/// Prvi broj je slučajan, a drugi se od njega razlikuje na zadatim mestima.
fn pairs(layout: &str, most: u32, random: &mut Random) -> Vec<(i32, i32)> {
    (0..WORK)
        .map(|_| {
            let diff = match layout {
                "exact" => random.scattered(most),
                "mixed" => {
                    let some = random.below(most + 1);
                    random.scattered(some)
                }
                _ => (u32::MAX >> (32 - most)) as i32,
            };
            let x = random.next() as i32 & i32::MAX;
            (x, x ^ diff)
        })
        .collect()
}

/// Medijana za jedan par, u nanosekundama. Pozivi su vezani u lanac:
/// rezultat je najviše 32, pa je `last >> 6` uvek nula i ne menja ulaz, ali
/// procesor mora da ga sačeka.
fn measure(solve: Solver, layout: &str, most: u32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(1) {
                let pairs = pairs(layout, most, &mut random);
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &(x, y) in &pairs {
                    last = solve(x ^ (last >> 6), y);
                }
                black_box(last);
                spent += start.elapsed();
                calls += WORK;
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    assert!(is_x86_feature_detected!("popcnt"), "procesor nema POPCNT");
    let mut groups = Vec::new();
    for layout in ["exact", "mixed", "low"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([("popcnt", popcnt as Solver)]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<17} {ns:>8.2} ns");
                fields.push(format!("\"{name}\": {ns:.2}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        groups.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", groups.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
