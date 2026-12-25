//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0326_power_of_three --example bench`
//!
//! Vreme je za jedan broj. `n` je koliko puta broj može da se podeli sa 3.
//! Rasporedi:
//! - `exact`: tačno n trojki; polovina su stepeni, a ostalo dvaput stepen;
//! - `mixed`: od 0 do n trojki, izmešano;
//! - `random`: bilo koji broj od 1 do 3^n.
//!
//! Još dva načina nisu rešenja sa stranice: `listed` je `matches!` sa svih
//! 20 stepena, a `log10` je količnik logaritama.

use leetcode_0326_power_of_three::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [u32; 7] = [1, 2, 4, 8, 12, 16, 18];
const ROUNDS: usize = 15;
/// Koliko se brojeva obradi između dva čitanja sata.
const WORK: usize = 50_000;

#[rustfmt::skip]
fn listed(n: i32) -> bool {
    matches!(n, 1 | 3 | 9 | 27 | 81 | 243 | 729 | 2_187 | 6_561 | 19_683
        | 59_049 | 177_147 | 531_441 | 1_594_323 | 4_782_969 | 14_348_907
        | 43_046_721 | 129_140_163 | 387_420_489 | 1_162_261_467)
}

fn log10(n: i32) -> bool {
    n > 0 && (f64::from(n).log10() / 3_f64.log10()).fract() == 0.0
}

struct Random(u64);

impl Random {
    fn below(&mut self, limit: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 >> 20) as u32 % limit
    }
}

fn numbers(layout: &str, n: u32, random: &mut Random) -> Vec<i32> {
    (0..WORK)
        .map(|_| {
            let threes = match layout {
                "exact" => n,
                "mixed" => random.below(n + 1),
                _ => return 1 + random.below(3_u32.pow(n)) as i32,
            };
            // dvaput 3^18 još staje u i32, a tri puta više ne
            (3_u32.pow(threes) << random.below(2)) as i32
        })
        .collect()
}

/// Medijana za jedan broj, u nanosekundama. Pozivi su vezani u lanac: `none`
/// je nula, ali prevodilac to ne zna, pa procesor mora da sačeka odgovor.
fn measure(solve: Solver, layout: &str, n: u32) -> f64 {
    let mut random = Random(0x2545_F491_4F6C_DD1D);
    let none = black_box(0);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                let nums = numbers(layout, n, &mut random);
                let solve = black_box(solve);
                let start = Instant::now();
                let mut last = false;
                for &x in &nums {
                    last = solve(x ^ (i32::from(last) & none));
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
    for layout in ["exact", "mixed", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("listed", listed as Solver), ("log10", log10 as Solver)])
            {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>3}  {name:<10} {ns:>8.2} ns");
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
