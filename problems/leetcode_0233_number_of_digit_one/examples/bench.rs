//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0233_number_of_digit_one --example bench`
//!
//! `n` je najveći broj u krugu, a svaki poziv dobija drugi. Rasporedi:
//! - `random`: nasumičan broj od n/10 do n;
//! - `small`: iste dužine, ali su mu cifre samo 0, 1 i 2, pa su sva tri
//!   slučaja podjednako česta.

use leetcode_0233_number_of_digit_one::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 9] = [
    10,
    100,
    1_000,
    10_000,
    100_000,
    1_000_000,
    10_000_000,
    100_000_000,
    1_000_000_000,
];
const ROUNDS: usize = 15;

struct Random(u64);

impl Random {
    fn below(&mut self, limit: i32) -> i32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 20) % limit as u64) as i32
    }
}

fn number(layout: &str, n: i32, random: &mut Random) -> i32 {
    if layout == "random" {
        return n / 10 + random.below(n - n / 10 + 1);
    }
    let mut value = 1 + random.below(2);
    for _ in 1..n.ilog10() {
        value = value * 10 + random.below(3);
    }
    value
}

/// Medijana po pozivu, u nanosekundama. Pozivi su vezani u lanac: `none` je
/// nula, ali prevodilac to ne zna, pa procesor mora da sačeka odgovor.
fn measure(name: &str, solve: Solver, layout: &str, n: i32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let none = black_box(0);
    let batch = if name == "brute_force" {
        (1_000_000 / n).clamp(1, 20_000)
    } else {
        20_000
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<i32> = (0..batch).map(|_| number(layout, n, &mut random)).collect();
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = 0;
                for &x in &inputs {
                    last = solve(x ^ (last & none));
                }
                black_box(last);
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["random", "small"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                // Preko deset miliona bi jedan poziv trajao oko sekunde i više.
                if name == "brute_force" && n > 10_000_000 {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(name, solve, layout, n);
                println!("{layout:<6} n={n:>10}  {name:<12} {ns:>13.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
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
