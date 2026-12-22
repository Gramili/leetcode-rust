//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0191_number_of_1_bits --example bench`
//!
//! `n` je broj jedinica, a vreme je za jedan broj. Rasporedi: tačno n
//! jedinica na slučajnim mestima, od 1 do n jedinica izmešano, i n jedinica
//! na najnižim mestima. `library` nije rešenje sa stranice, nego
//! `u32::count_ones`.

use leetcode_0191_number_of_1_bits::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 8] = [1, 2, 4, 8, 12, 16, 24, 31];
const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const WORK: usize = 50_000;

fn library(n: i32) -> i32 {
    (n as u32).count_ones() as i32
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as u32 % limit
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

fn numbers(layout: &str, ones: u32, random: &mut Random) -> Vec<i32> {
    (0..WORK)
        .map(|_| match layout {
            "exact" => random.scattered(ones),
            "mixed" => {
                let some = 1 + random.below(ones);
                random.scattered(some)
            }
            _ => (u32::MAX >> (32 - ones)) as i32,
        })
        .collect()
}

/// Medijana za jedan broj, u nanosekundama. Pozivi su vezani u lanac: rezultat
/// je najviše 32, pa je `last >> 6` uvek nula i ne menja ulaz, ali procesor
/// mora da ga sačeka.
fn measure(solve: Solver, layout: &str, ones: u32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let nums = numbers(layout, ones, &mut random);
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &x in &nums {
                    last = solve(x ^ (last >> 6));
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
    let mut groups = Vec::new();
    for layout in ["exact", "mixed", "low"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("library", library as Solver)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<14} {ns:>8.2} ns");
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
