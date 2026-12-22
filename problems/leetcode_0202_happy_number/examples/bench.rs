//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0202_happy_number --example bench`
//!
//! `n` je broj cifara, a vreme je za jedan broj. Rasporedi: slučajni
//! brojevi, samo srećni, i samo nesrećni.

use leetcode_0202_happy_number::{SOLUTIONS, Solver, known_cycle};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 6] = [1, 2, 3, 5, 7, 10];
const ROUNDS: usize = 15;
/// Koliko različitih ulaza dobije svako rešenje u jednom krugu.
const WORK: usize = 20_000;

struct Random(u64);

impl Random {
    /// Slučajan broj od tačno `digits` cifara koji staje u i32.
    fn number(&mut self, digits: u32) -> i32 {
        let low = 10_i64.pow(digits - 1);
        let high = (low * 10).min(1 << 31);
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (low + (self.0 >> 20) as i64 % (high - low)) as i32
    }
}

/// Medijana za jedan broj, u nanosekundama.
fn measure(solve: Solver, numbers: &[i32]) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let solve = black_box(solve);
                let start = Instant::now();
                let happy = numbers.iter().filter(|&&n| solve(n)).count();
                black_box(happy);
                spent += start.elapsed();
                calls += numbers.len();
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut groups = Vec::new();
    for layout in ["random", "happy", "unhappy"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let numbers: Vec<i32> = std::iter::repeat_with(|| random.number(n))
                .filter(|&x| match layout {
                    "happy" => known_cycle::is_happy(x),
                    "unhappy" => !known_cycle::is_happy(x),
                    _ => true,
                })
                .take(WORK)
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &numbers);
                println!("{layout:<8} n={n:>3}  {name:<12} {ns:>9.2} ns");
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
